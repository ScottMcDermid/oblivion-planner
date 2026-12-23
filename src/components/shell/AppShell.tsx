'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Box,
  CssBaseline,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  ListSubheader,
  StyledEngineProvider,
  ThemeProvider,
  Tooltip,
  Typography,
  useMediaQuery,
} from '@mui/material';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { GiRunningShoe, GiScrollQuill } from 'react-icons/gi';

import theme from '@/lib/theme';
import { AppNavContext, SIDEBAR_BREAKPOINT } from '@/components/shell/AppNavContext';
import { TOOL_GROUPS, TOOLS, SITE_NAME, type Tool } from '@/components/shell/tools';

const SIDEBAR_WIDTH = 220;
const SIDEBAR_COLLAPSED_WIDTH = 56;
const COLLAPSED_STORAGE_KEY = 'oblivion-tools:sidebar-collapsed';
const EXPANDED_BY_DEFAULT_MIN_WIDTH = 1600;

function ToolIcon({ tool }: { tool: Tool }) {
  if (tool.iconKey === 'speed') return <GiRunningShoe style={{ fontSize: 22 }} aria-hidden />;
  if (tool.iconKey === 'census') return <GiScrollQuill style={{ fontSize: 22 }} aria-hidden />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={tool.iconSrc} alt="" width={22} height={22} style={{ display: 'block' }} />;
}

function isActive(pathname: string | null, slug: string) {
  if (!pathname) return false;
  return pathname === `/${slug}` || pathname.startsWith(`/${slug}/`);
}

interface NavListProps {
  collapsed: boolean;
  onNavigate?: () => void;
}

function NavList({ collapsed, onNavigate }: NavListProps) {
  const pathname = usePathname();

  return (
    <nav aria-label="Oblivion tools">
      {TOOL_GROUPS.map((group, groupIndex) => (
        <List
          key={group}
          dense
          disablePadding
          subheader={
            collapsed ? undefined : (
              <ListSubheader
                disableSticky
                sx={{
                  bgcolor: 'transparent',
                  color: 'text.disabled',
                  fontSize: '0.65rem',
                  letterSpacing: '0.2em',
                  lineHeight: '2rem',
                  textTransform: 'uppercase',
                }}
              >
                {group}
              </ListSubheader>
            )
          }
        >
          {collapsed && groupIndex > 0 && <Divider sx={{ my: 1, mx: 1.5 }} />}
          {TOOLS.filter((t) => t.group === group).map((tool) => {
            const active = isActive(pathname, tool.slug);
            const button = (
              <ListItemButton
                component={Link}
                href={`/${tool.slug}`}
                selected={active}
                aria-current={active ? 'page' : undefined}
                aria-label={collapsed ? tool.label : undefined}
                onClick={onNavigate}
                sx={{
                  mx: 1,
                  mb: 0.25,
                  borderRadius: 1.5,
                  minHeight: 40,
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  px: collapsed ? 0 : 1.5,
                  '&.Mui-selected': {
                    bgcolor: 'rgba(253, 224, 71, 0.12)',
                    color: 'secondary.main',
                  },
                  '&.Mui-selected:hover': { bgcolor: 'rgba(253, 224, 71, 0.18)' },
                }}
              >
                <ListItemIcon
                  sx={{ minWidth: 0, mr: collapsed ? 0 : 1.5, color: 'inherit', opacity: active ? 1 : 0.85 }}
                >
                  <ToolIcon tool={tool} />
                </ListItemIcon>
                {!collapsed && (
                  <ListItemText
                    primary={tool.label}
                    primaryTypographyProps={{ fontSize: '0.85rem', fontWeight: active ? 600 : 400, noWrap: true }}
                  />
                )}
              </ListItemButton>
            );
            return collapsed ? (
              <Tooltip key={tool.slug} title={tool.label} placement="right">
                {button}
              </Tooltip>
            ) : (
              <React.Fragment key={tool.slug}>{button}</React.Fragment>
            );
          })}
        </List>
      ))}
    </nav>
  );
}

function Brand({ collapsed }: { collapsed: boolean }) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        height: 48,
        px: collapsed ? 0 : 2,
        justifyContent: collapsed ? 'center' : 'flex-start',
        flexShrink: 0,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/oblivion-tools-icon.ico" alt="" width={18} height={18} style={{ display: 'block' }} />
      {!collapsed && (
        <Typography noWrap sx={{ fontSize: '0.95rem', fontWeight: 'bold', color: 'secondary.main' }}>
          {SITE_NAME}
        </Typography>
      )}
    </Box>
  );
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  // Explicit user choice, or null to follow the screen width. The tools use
  // viewport-based breakpoints, so the full-width sidebar is only the default
  // on wide screens where it doesn't squeeze their layouts.
  const [collapsedPref, setCollapsedPref] = useState<boolean | null>(null);
  const isWideScreen = useMediaQuery(`(min-width: ${EXPANDED_BY_DEFAULT_MIN_WIDTH}px)`);
  const collapsed = collapsedPref ?? !isWideScreen;

  // Restore the desktop sidebar preference after hydration.
  useEffect(() => {
    const stored = window.localStorage.getItem(COLLAPSED_STORAGE_KEY);
    if (stored !== null) setCollapsedPref(stored === 'true');
  }, []);

  const toggleCollapsed = useCallback(() => {
    const next = !collapsed;
    window.localStorage.setItem(COLLAPSED_STORAGE_KEY, String(next));
    setCollapsedPref(next);
  }, [collapsed]);

  const navContext = useMemo(() => ({ openNav: () => setMobileOpen(true) }), []);
  const sidebarWidth = collapsed ? SIDEBAR_COLLAPSED_WIDTH : SIDEBAR_WIDTH;

  return (
    <StyledEngineProvider injectFirst>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AppNavContext.Provider value={navContext}>
          {/* Desktop: permanent sidebar */}
          <Box
            component="aside"
            sx={{
              display: { xs: 'none', [SIDEBAR_BREAKPOINT]: 'flex' },
              flexDirection: 'column',
              position: 'fixed',
              inset: '0 auto 0 0',
              width: sidebarWidth,
              zIndex: (t) => t.zIndex.appBar + 1,
              bgcolor: '#191919',
              borderRight: 1,
              borderColor: 'divider',
              overflowX: 'hidden',
              transition: 'width 150ms ease',
            }}
          >
            <Brand collapsed={collapsed} />
            <Divider />
            <Box sx={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', py: 1 }}>
              <NavList collapsed={collapsed} />
            </Box>
            <Divider />
            <Box sx={{ display: 'flex', justifyContent: collapsed ? 'center' : 'flex-end', p: 0.5 }}>
              <Tooltip title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} placement="right">
                <IconButton
                  size="small"
                  onClick={toggleCollapsed}
                  aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                >
                  {collapsed ? <ChevronRightIcon fontSize="small" /> : <ChevronLeftIcon fontSize="small" />}
                </IconButton>
              </Tooltip>
            </Box>
          </Box>

          {/* Mobile: drawer opened from each tool's app bar menu button */}
          <Drawer
            variant="temporary"
            anchor="left"
            open={mobileOpen}
            onClose={() => setMobileOpen(false)}
            ModalProps={{ keepMounted: true }}
            sx={{
              display: { xs: 'block', [SIDEBAR_BREAKPOINT]: 'none' },
              '& .MuiDrawer-paper': { width: 260, bgcolor: '#191919', backgroundImage: 'none' },
            }}
          >
            <Brand collapsed={false} />
            <Divider />
            <Box sx={{ py: 1 }}>
              <NavList collapsed={false} onNavigate={() => setMobileOpen(false)} />
            </Box>
          </Drawer>

          <Box
            sx={{
              ml: { xs: 0, [SIDEBAR_BREAKPOINT]: `${sidebarWidth}px` },
              minWidth: 0,
              transition: 'margin-left 150ms ease',
            }}
          >
            {children}
          </Box>
        </AppNavContext.Provider>
      </ThemeProvider>
    </StyledEngineProvider>
  );
}
