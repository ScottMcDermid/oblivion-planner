'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AppBar,
  Box,
  Button,
  CircularProgress,
  Collapse,
  Dialog,
  DialogContent,
  DialogTitle,
  Drawer,
  IconButton,
  Toolbar,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { ThemeProvider, StyledEngineProvider, useTheme } from '@mui/material/styles';
import { ArrowBack, Close } from '@mui/icons-material';
import theme from '@/apps/census/theme';
import { useNpcStore } from '@/apps/census/data/npcStore';
import { useHydrated } from '@/apps/census/hooks/useHydrated';
import { npcDefinitions, npcDefinitionById, npcCityById } from '@/apps/census/data/npcs';
import { LocationDLC, NpcCity, NpcDefinition, NpcFaction, NpcRace, NpcStatus, getDefaultAggression } from '@/apps/census/utils/npcTypes';
import NpcList, { NpcListHandle } from '@/apps/census/components/NpcList';
import NpcDetail from '@/apps/census/components/NpcDetail';
import NpcFilters from '@/apps/census/components/NpcFilters';
import ConfirmDialog from '@/apps/census/components/ConfirmDialog';

import NavMenuButton from '@/components/shell/NavMenuButton';
import SiteFooter from '@/components/shell/SiteFooter';

function CensusContent({ npcId }: { npcId?: string }) {
  const muiTheme = useTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down('md'));
  const hydrated = useHydrated();

  const completedQuests = useNpcStore((s) => s.completedQuests);
  const acquiredItems = useNpcStore((s) => s.acquiredItems);
  // Always subscribe to the full npcStatuses map (needed for list item icons and detail panel),
  // but the filteredNpcs memo below only references it when statusFilters is non-empty.
  const npcStatuses = useNpcStore((s) => s.npcStatuses);
  const statusFilters = useNpcStore((s) => s.statusFilters);
  // Stable reference used by filteredNpcs: only resolves to the live map when the status
  // filter is actually active, so toggling a single NPC's status does not invalidate the
  // memo (and trigger a full re-filter) when no status filter is in use.
  const npcStatusesForFilter = useNpcStore((s) =>
    s.statusFilters.length > 0 ? s.npcStatuses : null,
  );
  const raceFilters = useNpcStore((s) => s.raceFilters);
  const genderFilters = useNpcStore((s) => s.genderFilters);
  const factionFilters = useNpcStore((s) => s.factionFilters);
  const dlcFilters = useNpcStore((s) => s.dlcFilters);
  const beggarFilter = useNpcStore((s) => s.beggarFilter);
  const merchantFilter = useNpcStore((s) => s.merchantFilter);
  const ambientFilter = useNpcStore((s) => s.ambientFilter);
  const trainerFilter = useNpcStore((s) => s.trainerFilter);
  const cityFilters = useNpcStore((s) => s.cityFilters);
  const responsibilityMin = useNpcStore((s) => s.responsibilityMin);
  const responsibilityMax = useNpcStore((s) => s.responsibilityMax);
  const aggressionMin = useNpcStore((s) => s.aggressionMin);
  const aggressionMax = useNpcStore((s) => s.aggressionMax);
  const {
    toggleQuestCompleted,
    toggleItemAcquired,
    setNpcStatus,
    toggleStatusFilter,
    toggleRaceFilter,
    toggleGenderFilter,
    toggleFactionFilter,
    toggleDLCFilter,
    toggleCityFilter,
    toggleBeggarFilter,
    toggleMerchantFilter,
    toggleAmbientFilter,
    toggleTrainerFilter,
    setResponsibilityRange,
    setAggressionRange,
    clearFilters,
    resetToDefaults,
  } = useNpcStore((s) => s.actions);

  const activeStatusFilters = React.useMemo(() => new Set<NpcStatus>(statusFilters), [statusFilters]);
  const activeRaceFilters = React.useMemo(() => new Set<NpcRace>(raceFilters), [raceFilters]);
  const activeGenderFilters = React.useMemo(() => new Set<'Male' | 'Female'>(genderFilters), [genderFilters]);
  const activeFactionFilters = React.useMemo(() => new Set<NpcFaction>(factionFilters), [factionFilters]);
  const activeDLCFilters = React.useMemo(() => new Set<LocationDLC>(dlcFilters), [dlcFilters]);
  const activeCityFilters = React.useMemo(() => new Set<NpcCity>(cityFilters), [cityFilters]);

  const [selectedNpcId, setSelectedNpcId] = useState<string | undefined>(npcId);

  const selectedNpc = React.useMemo(
    () => (selectedNpcId ? npcDefinitionById[selectedNpcId] ?? null : null),
    [selectedNpcId],
  );

  const displayedNpcRef = useRef<NpcDefinition | null>(null);
  if (selectedNpc) displayedNpcRef.current = selectedNpc;
  const displayedNpc = selectedNpc ?? displayedNpcRef.current;

  const navigateTo = useCallback((id?: string) => {
    const path = id ? `/census/npc/${id}` : '/census';
    window.history.pushState(null, '', path);
    setSelectedNpcId(id);
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      const match = window.location.pathname.match(/^\/census\/npc\/(.+)$/);
      setSelectedNpcId(match ? match[1] : undefined);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const npcListRef = useRef<NpcListHandle>(null);

  const [search, setSearch] = useState('');
  const [filterPanelOpen, setFilterPanelOpen] = useState(false);
  const [isConfirmingReset, setIsConfirmingReset] = useState(false);
  const mobileDetailOpen = isMobile && !!selectedNpc;

  const hasActiveFilters =
    activeStatusFilters.size > 0 || activeRaceFilters.size > 0 || activeGenderFilters.size > 0 || activeFactionFilters.size > 0 || activeDLCFilters.size > 0 || activeCityFilters.size > 0 ||
    beggarFilter || merchantFilter || ambientFilter || trainerFilter || responsibilityMin > 0 || responsibilityMax < 100 || aggressionMin > 0 || aggressionMax < 100;

  const filteredNpcs = React.useMemo(() => {
    return npcDefinitions.filter((npc) => {
      // Status: npcStatusesForFilter is null when no status filter is active, skipping the
      // map lookup entirely and keeping this memo stable during per-NPC status updates.
      if (npcStatusesForFilter !== null) {
        const npcStatus = npcStatusesForFilter[npc.id] ?? 'unacquainted';
        if (!activeStatusFilters.has(npcStatus)) return false;
      }
      if (activeRaceFilters.size > 0 && !activeRaceFilters.has(npc.race)) return false;
      if (activeGenderFilters.size > 0 && !activeGenderFilters.has(npc.gender)) return false;
      if (activeFactionFilters.size > 0 && !activeFactionFilters.has(npc.faction!)) return false;
      if (activeDLCFilters.size > 0) {
        const npcDLC = npc.dlc ?? 'Base';
        const hasMatchingQuestDLC = npc.quests?.some((q) => q.dlc && activeDLCFilters.has(q.dlc)) ?? false;
        if (!activeDLCFilters.has(npcDLC) && !hasMatchingQuestDLC) return false;
      }
      // Use pre-computed city — no allocation per NPC per filter pass.
      if (activeCityFilters.size > 0 && !activeCityFilters.has(npcCityById[npc.id] as NpcCity)) return false;
      if (beggarFilter && npc.beggar !== true) return false;
      if (merchantFilter && npc.merchant !== true) return false;
      if (ambientFilter && npc.ambient !== true) return false;
      if (trainerFilter && !npc.trainer) return false;
      const npcResponsibility = npc.responsibility ?? 50;
      if (npcResponsibility < responsibilityMin || npcResponsibility > responsibilityMax) return false;
      const npcAggression = getDefaultAggression(npc);
      if (npcAggression < aggressionMin || npcAggression > aggressionMax) return false;
      return true;
    });
  }, [npcStatusesForFilter, activeStatusFilters, activeRaceFilters, activeGenderFilters, activeFactionFilters, activeDLCFilters, activeCityFilters, beggarFilter, merchantFilter, ambientFilter, trainerFilter, responsibilityMin, responsibilityMax, aggressionMin, aggressionMax]);

  // Apply search on top of store filters. Kept as a separate memo so the expensive
  // store-filter pass above stays stable while the user is typing.
  const searchLower = React.useMemo(() => search.toLowerCase(), [search]);
  const visibleNpcs = React.useMemo(
    () =>
      search === ''
        ? filteredNpcs
        : filteredNpcs.filter((npc) => npc.name.toLowerCase().includes(searchLower)),
    [filteredNpcs, search, searchLower],
  );

  // Global keyboard shortcuts:
  //   '/'          → focus + select-all in the search field
  //   Escape       → blur the currently-focused input
  //   Enter        → (while search focused) blur + select the first result
  //   ArrowDown/j  → select the next NPC in the filtered list (wraps)
  //   ArrowUp/k    → select the previous NPC in the filtered list (wraps)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;

      if (e.key === 'Escape') {
        if (isInInput) (target as HTMLInputElement).blur();
        return;
      }

      // Enter while the search field is focused: blur and select the first result.
      if (e.key === 'Enter' && isInInput) {
        (target as HTMLInputElement).blur();
        if (visibleNpcs.length > 0) {
          const first = visibleNpcs[0];
          window.history.pushState(null, '', `/census/npc/${first.id}`);
          npcListRef.current?.scrollToIndex(0);
          setSelectedNpcId(first.id);
        }
        return;
      }

      // All other hotkeys are suppressed when an input is focused.
      if (isInInput) return;

      if (e.key === '/') {
        e.preventDefault();
        npcListRef.current?.focusSearch();
        return;
      }

      const isDown = e.key === 'ArrowDown' || e.key === 'j';
      const isUp = e.key === 'ArrowUp' || e.key === 'k';

      if (!isDown && !isUp) return;
      e.preventDefault();

      setSelectedNpcId((currentId) => {
        if (visibleNpcs.length === 0) return currentId;

        const currentIndex = currentId
          ? visibleNpcs.findIndex((npc) => npc.id === currentId)
          : -1;

        let nextIndex: number;
        if (isDown) {
          nextIndex = currentIndex < visibleNpcs.length - 1 ? currentIndex + 1 : 0;
        } else {
          nextIndex = currentIndex > 0 ? currentIndex - 1 : visibleNpcs.length - 1;
        }

        const nextNpc = visibleNpcs[nextIndex];
        window.history.pushState(null, '', `/census/npc/${nextNpc.id}`);
        npcListRef.current?.scrollToIndex(nextIndex);
        return nextNpc.id;
      });
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [visibleNpcs]);

  const handleSelectNpc = (npc: NpcDefinition) => {
    navigateTo(npc.id);
  };

  const handleResetConfirm = (confirm: boolean) => {
    setIsConfirmingReset(false);
    if (confirm) {
      resetToDefaults();
      navigateTo();
    }
  };

  if (!hydrated) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
          backgroundColor: 'background.default',
        }}
      >
        <CircularProgress sx={{ color: 'primary.main' }} />
      </Box>
    );
  }

  const detailContent = selectedNpc ? (
    <NpcDetail
      npc={selectedNpc}
      status={npcStatuses[selectedNpc.id] ?? 'unacquainted'}
      onStatusChange={(status) => setNpcStatus(selectedNpc.id, status)}
      completedQuests={completedQuests}
      acquiredItems={acquiredItems}
      onToggleQuest={(name) => toggleQuestCompleted(name)}
      onToggleItem={(name) => toggleItemAcquired(selectedNpc.id, name)}
      activeDLCFilters={activeDLCFilters}
    />
  ) : (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100%',
        color: 'text.secondary',
      }}
    >
      <Typography variant="body2">Select an NPC to view details</Typography>
    </Box>
  );

  const filterPanel = (
    <NpcFilters
      activeStatusFilters={activeStatusFilters}
      onToggleStatusFilter={toggleStatusFilter}
      activeRaceFilters={activeRaceFilters}
      onToggleRaceFilter={toggleRaceFilter}
      activeGenderFilters={activeGenderFilters}
      onToggleGenderFilter={toggleGenderFilter}
      activeFactionFilters={activeFactionFilters}
      onToggleFactionFilter={toggleFactionFilter}
      activeDLCFilters={activeDLCFilters}
      onToggleDLCFilter={toggleDLCFilter}
      activeCityFilters={activeCityFilters}
      onToggleCityFilter={toggleCityFilter}
      beggarFilter={beggarFilter}
      onToggleBeggarFilter={toggleBeggarFilter}
      merchantFilter={merchantFilter}
      onToggleMerchantFilter={toggleMerchantFilter}
      ambientFilter={ambientFilter}
      onToggleAmbientFilter={toggleAmbientFilter}
      trainerFilter={trainerFilter}
      onToggleTrainerFilter={toggleTrainerFilter}
      responsibilityMin={responsibilityMin}
      responsibilityMax={responsibilityMax}
      onSetResponsibilityRange={setResponsibilityRange}
      aggressionMin={aggressionMin}
      aggressionMax={aggressionMax}
      onSetAggressionRange={setAggressionRange}
    />
  );

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        maxWidth: '100%',
        overflowX: 'hidden',
        backgroundColor: 'background.default',
      }}
    >
      <AppBar position="static" sx={{ backgroundColor: 'background.paper' }} elevation={1}>
        <Toolbar variant="dense" sx={{ gap: 1, overflow: 'hidden' }}>
          <NavMenuButton />
          <Typography
            variant="h6"
            noWrap
            sx={{ fontSize: '1rem', fontWeight: 'bold', color: 'secondary.main' }}
          >
            Oblivion Census
          </Typography>
          <Box sx={{ flex: 1 }} />
          <Button
            size="small"
            onClick={() => setIsConfirmingReset(true)}
            sx={{
              fontSize: '0.7rem',
              textTransform: 'none',
              color: 'text.secondary',
            }}
          >
            Reset
          </Button>
        </Toolbar>
      </AppBar>

      <Box sx={{ display: 'flex', height: 'calc(100vh - 48px)', overflow: 'hidden' }}>
        {/* Filter Panel - Desktop */}
        {!isMobile && (
          <Collapse orientation="horizontal" in={filterPanelOpen} timeout={250}>
            <Box
              sx={{
                width: 250,
                minWidth: 250,
                borderRight: '1px solid',
                borderColor: 'divider',
                overflow: 'auto',
                p: 1.5,
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  mb: 1.5,
                }}
              >
                <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                  Filters
                </Typography>
                <IconButton size="small" onClick={() => setFilterPanelOpen(false)}>
                  <Close fontSize="small" />
                </IconButton>
              </Box>
              {filterPanel}
              {hasActiveFilters && (
                <Button
                  size="small"
                  onClick={clearFilters}
                  sx={{ mt: 1.5, fontSize: '0.7rem', textTransform: 'none', color: 'text.secondary' }}
                >
                  Clear filters
                </Button>
              )}
            </Box>
          </Collapse>
        )}

        {/* NPC List */}
        <Box
          sx={{
            width: isMobile ? '100%' : 380,
            minWidth: isMobile ? '100%' : 380,
            borderRight: isMobile ? 'none' : '1px solid',
            borderColor: 'divider',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <NpcList
            ref={npcListRef}
            filteredNpcs={visibleNpcs}
            selectedId={selectedNpc?.id ?? null}
            onSelect={handleSelectNpc}
            search={search}
            onSearchChange={setSearch}
            onToggleFilter={() => setFilterPanelOpen((prev) => !prev)}
            hasActiveFilters={hasActiveFilters}
            npcStatuses={npcStatuses}
          />
        </Box>

        {/* Detail Panel - Desktop */}
        {!isMobile && <Box sx={{ flex: 1, overflow: 'auto' }}>{detailContent}</Box>}

        {/* Detail Drawer - Mobile */}
        {isMobile && (
          <Drawer
            anchor="right"
            open={mobileDetailOpen}
            onClose={() => navigateTo()}
            transitionDuration={{ enter: 250, exit: 200 }}
            PaperProps={{
              sx: { width: '100%', backgroundColor: 'background.default' },
            }}
          >
            <Box sx={{ p: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
              <IconButton onClick={() => navigateTo()} size="small">
                <ArrowBack />
              </IconButton>
            </Box>
            {displayedNpc ? (
              <NpcDetail
                npc={displayedNpc}
                status={npcStatuses[displayedNpc.id] ?? 'unacquainted'}
                onStatusChange={(status) => setNpcStatus(displayedNpc.id, status)}
                completedQuests={completedQuests}
                acquiredItems={acquiredItems}
                onToggleQuest={(name) => toggleQuestCompleted(name)}
                onToggleItem={(name) => toggleItemAcquired(displayedNpc.id, name)}
                activeDLCFilters={activeDLCFilters}
              />
            ) : null}
          </Drawer>
        )}
      </Box>

      {/* Filter Dialog - Mobile */}
      {isMobile && (
        <Dialog
          open={filterPanelOpen}
          onClose={() => setFilterPanelOpen(false)}
          fullWidth
          maxWidth="xs"
        >
          <DialogTitle
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              pb: 1,
            }}
          >
            <span style={{ fontWeight: 'bold' }}>Filters</span>
            <IconButton size="small" onClick={() => setFilterPanelOpen(false)}>
              <Close fontSize="small" />
            </IconButton>
          </DialogTitle>
          <DialogContent>
            {filterPanel}
            {hasActiveFilters && (
              <Button
                size="small"
                onClick={clearFilters}
                sx={{ mt: 1.5, fontSize: '0.7rem', textTransform: 'none', color: 'text.secondary' }}
              >
                Clear filters
              </Button>
            )}
          </DialogContent>
        </Dialog>
      )}

      {/* Footer */}
      <SiteFooter className="mt-16" />

      <ConfirmDialog
        open={isConfirmingReset}
        description="This will reset all quest and item tracking. This cannot be undone."
        handleClose={handleResetConfirm}
      />
    </Box>
  );
}

export default function Census({ npcId }: { npcId?: string }) {
  return (
    <StyledEngineProvider injectFirst>
      <ThemeProvider theme={theme}>
        <CensusContent npcId={npcId} />
      </ThemeProvider>
    </StyledEngineProvider>
  );
}
