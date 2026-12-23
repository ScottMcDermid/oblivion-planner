'use client';

import React from 'react';
import { IconButton } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import { SIDEBAR_BREAKPOINT, useAppNav } from '@/components/shell/AppNavContext';

/**
 * Hamburger button placed at the start of each tool's app bar. It opens the
 * tool navigation drawer on small screens and is hidden once the permanent
 * sidebar is visible.
 */
export default function NavMenuButton() {
  const { openNav } = useAppNav();
  return (
    <IconButton
      size="small"
      edge="start"
      aria-label="Open tool navigation"
      onClick={openNav}
      sx={{ display: { xs: 'inline-flex', [SIDEBAR_BREAKPOINT]: 'none' } }}
    >
      <MenuIcon fontSize="small" />
    </IconButton>
  );
}
