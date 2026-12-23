'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ListImperativeAPI } from 'react-window';
import {
  AppBar,
  Box,
  Button,
  Chip,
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
import theme from '@/apps/wayshrine/theme';
import { useLocationStore } from '@/apps/wayshrine/data/locationStore';
import { useHydrated } from '@/apps/wayshrine/hooks/useHydrated';
import { locationDefinitions, locationDefinitionById } from '@/apps/wayshrine/data/locations';
import { DungeonInhabitant, LocationDLC, LocationDefinition, LocationStatus, LocationType } from '@/apps/wayshrine/utils/locationTypes';
import { useDebouncedCallback } from '@/apps/wayshrine/hooks/useDebouncedCallback';
import LocationList from '@/apps/wayshrine/components/LocationList';
import LocationDetail from '@/apps/wayshrine/components/LocationDetail';
import LocationFilters from '@/apps/wayshrine/components/LocationFilters';
import ConfirmDialog from '@/apps/wayshrine/components/ConfirmDialog';
import CompletionDialog from '@/apps/wayshrine/components/CompletionDialog';

import NavMenuButton from '@/components/shell/NavMenuButton';
import SiteFooter from '@/components/shell/SiteFooter';

function WayshrineContent({ locationId }: { locationId?: string }) {
  const muiTheme = useTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down('md'));
  const hydrated = useHydrated();

  const locations = useLocationStore((s) => s.locations);
  const completedQuests = useLocationStore((s) => s.completedQuests);
  const foundSkillBooks = useLocationStore((s) => s.foundSkillBooks);
  const investedMerchants = useLocationStore((s) => s.investedMerchants);
  const acquiredItems = useLocationStore((s) => s.acquiredItems);
  const acquiredPowers = useLocationStore((s) => s.acquiredPowers);
  const purchasedHouses = useLocationStore((s) => s.purchasedHouses);
  const purchasedHorses = useLocationStore((s) => s.purchasedHorses);
  const collectedNirnroots = useLocationStore((s) => s.collectedNirnroots);
  const spokenBeggars = useLocationStore((s) => s.spokenBeggars);
  const unofficialPatch = useLocationStore((s) => s.unofficialPatch);
  const typeFilters = useLocationStore((s) => s.typeFilters);
  const statusFilters = useLocationStore((s) => s.statusFilters);
  const dlcFilters = useLocationStore((s) => s.dlcFilters);
  const inhabitantFilters = useLocationStore((s) => s.inhabitantFilters);
  const completionScope = useLocationStore((s) => s.completionScope);
  const {
    setLocationStatus,
    toggleQuestCompleted,
    toggleSkillBookFound,
    toggleMerchantInvested,
    toggleItemAcquired,
    togglePowerAcquired,
    toggleHousePurchased,
    toggleHorsePurchased,
    toggleNirnrootCollected,
    toggleBeggarSpoken,
    toggleUnofficialPatch,
    toggleTypeFilter,
    toggleStatusFilter,
    toggleDLCFilter,
    toggleInhabitantFilter,
    toggleCompletionScope,
    clearFilters,
    resetToDefaults,
  } = useLocationStore((s) => s.actions);

  const activeFilters = useMemo(() => new Set<LocationType>(typeFilters), [typeFilters]);
  const activeStatusFilters = useMemo(() => new Set<LocationStatus>(statusFilters), [statusFilters]);
  const activeDLCFilters = useMemo(() => new Set<LocationDLC>(dlcFilters), [dlcFilters]);
  const activeInhabitantFilters = useMemo(() => new Set<DungeonInhabitant>(inhabitantFilters), [inhabitantFilters]);
  const activeCompletionScope = useMemo(() => new Set<LocationDLC>(completionScope), [completionScope]);

  const [selectedLocationId, setSelectedLocationId] = useState<string | undefined>(locationId);

  const selectedLocation = useMemo(
    () => (selectedLocationId ? locationDefinitionById[selectedLocationId] ?? null : null),
    [selectedLocationId],
  );

  // Search state (lifted from LocationList for hotkey access)
  const [searchInputValue, setSearchInputValue] = useState('');
  const [search, setSearch] = useState('');
  const debouncedSetSearch = useDebouncedCallback(setSearch, 150);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<ListImperativeAPI>(null);

  const handleSearchInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearchInputValue(e.target.value);
      debouncedSetSearch(e.target.value);
    },
    [debouncedSetSearch],
  );

  const displayedLocationRef = useRef<LocationDefinition | null>(null);
  if (selectedLocation) {
    displayedLocationRef.current = selectedLocation;
  }
  const displayedLocation = selectedLocation ?? displayedLocationRef.current;

  const navigateTo = useCallback((id?: string) => {
    const path = id ? `/wayshrine/location/${id}` : '/wayshrine';
    window.history.pushState(null, '', path);
    setSelectedLocationId(id);
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      const match = window.location.pathname.match(/^\/wayshrine\/location\/(.+)$/);
      setSelectedLocationId(match ? match[1] : undefined);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const [filterPanelOpen, setFilterPanelOpen] = useState(false);
  const [isConfirmingReset, setIsConfirmingReset] = useState(false);
  const [completionDialogOpen, setCompletionDialogOpen] = useState(false);
  const mobileDetailOpen = isMobile && !!selectedLocation;

  const hasActiveFilters = activeFilters.size > 0 || activeStatusFilters.size > 0 || activeDLCFilters.size > 0 || activeInhabitantFilters.size > 0;

  const filteredLocations = useMemo(
    () =>
      locationDefinitions.filter((loc) => {
        const matchesFilter = activeFilters.size === 0 || activeFilters.has(loc.type);
        const status = locations[loc.id] || 'undiscovered';
        const matchesStatus = activeStatusFilters.size === 0 || activeStatusFilters.has(status);
        const locDLC = loc.dlc ?? 'Base';
        const hasMatchingQuestDLC = loc.quests?.some((q) => q.dlc && activeDLCFilters.has(q.dlc)) ?? false;
        const matchesDLC = activeDLCFilters.size === 0 || activeDLCFilters.has(locDLC) || hasMatchingQuestDLC;
        const inScope = activeCompletionScope.size === 0 || activeCompletionScope.has(locDLC);
        const matchesInhabitant =
          activeInhabitantFilters.size === 0 ||
          (loc.inhabitants?.some((i) => activeInhabitantFilters.has(i)) ?? false);
        return matchesFilter && matchesStatus && matchesDLC && inScope && matchesInhabitant;
      }),
    [locations, activeFilters, activeStatusFilters, activeDLCFilters, activeInhabitantFilters, activeCompletionScope],
  );

  const searchLower = useMemo(() => search.toLowerCase(), [search]);

  const displayedLocations = useMemo(
    () =>
      search === ''
        ? filteredLocations
        : filteredLocations.filter((loc) => loc.name.toLowerCase().includes(searchLower)),
    [filteredLocations, search, searchLower],
  );

  const selectedIndex = useMemo(
    () => (selectedLocation ? displayedLocations.findIndex((l) => l.id === selectedLocation.id) : -1),
    [displayedLocations, selectedLocation],
  );

  // Shared scope sets — computed once per scope change, reused by both totals and completed
  const scopedIds = useMemo(() => {
    const locationIds = new Set<string>();
    const questNames = new Set<string>();
    const horseNames = new Set<string>();
    for (const loc of locationDefinitions) {
      const locDLC = loc.dlc ?? 'Base';
      if (activeCompletionScope.size === 0 || activeCompletionScope.has(locDLC)) {
        locationIds.add(loc.id);
        loc.quests?.forEach((q) => {
          const questDLC = q.dlc ?? locDLC;
          if (activeCompletionScope.size === 0 || activeCompletionScope.has(questDLC)) {
            questNames.add(q.name);
          }
        });
        loc.horses?.forEach((h) => horseNames.add(h.name));
      }
    }
    return { locationIds, questNames, horseNames };
  }, [activeCompletionScope]);

  const totals = useMemo(() => {
    const { locationIds, questNames, horseNames } = scopedIds;
    let skillBooks = 0, merchants = 0, uniqueItems = 0, houses = 0, greaterPowers = 0, nirnroots = 0, beggars = 0;
    for (const loc of locationDefinitions) {
      if (locationIds.has(loc.id)) {
        skillBooks += loc.skillBooks?.length ?? 0;
        merchants += loc.merchants?.length ?? 0;
        uniqueItems += loc.uniqueItems?.length ?? 0;
        houses += loc.houses?.length ?? 0;
        greaterPowers += loc.greaterPowers?.length ?? 0;
        nirnroots += loc.nirnroots?.length ?? 0;
        beggars += loc.beggars?.length ?? 0;
      }
    }
    return { locations: locationIds.size, quests: questNames.size, skillBooks, merchants, uniqueItems, houses, horses: horseNames.size, greaterPowers, nirnroots, beggars };
  }, [scopedIds]);

  const completed = useMemo(() => {
    const { locationIds, questNames, horseNames } = scopedIds;
    return {
      locations: Object.entries(locations).filter(([id, s]) => s === 'cleared' && locationIds.has(id)).length,
      quests: Object.keys(completedQuests).filter((name) => questNames.has(name)).length,
      skillBooks: Object.keys(foundSkillBooks).filter((key) => locationIds.has(key.split(':')[0])).length,
      merchants: Object.keys(investedMerchants).filter((key) => locationIds.has(key.split(':')[0])).length,
      uniqueItems: Object.keys(acquiredItems).filter((key) => locationIds.has(key.split(':')[0])).length,
      houses: Object.keys(purchasedHouses).filter((key) => locationIds.has(key.split(':')[0])).length,
      horses: Object.keys(purchasedHorses).filter((name) => horseNames.has(name)).length,
      greaterPowers: Object.keys(acquiredPowers).filter((key) => locationIds.has(key.split(':')[0])).length,
      nirnroots: Object.keys(collectedNirnroots).filter((key) => locationIds.has(key.split(':')[0])).length,
      beggars: Object.keys(spokenBeggars).filter((key) => locationIds.has(key.split(':')[0])).length,
    };
  }, [scopedIds, locations, completedQuests, foundSkillBooks, investedMerchants, acquiredItems, purchasedHouses, purchasedHorses, acquiredPowers, collectedNirnroots, spokenBeggars]);

  const overallPercent = useMemo(() => {
    const cats = ['locations', 'quests', 'skillBooks', 'merchants', 'uniqueItems', 'houses', 'horses', 'greaterPowers', 'nirnroots', 'beggars'] as const;
    const percentages = cats.map((cat) =>
      totals[cat] > 0 ? (completed[cat] / totals[cat]) * 100 : 100,
    );
    return Math.round(percentages.reduce((a, b) => a + b, 0) / cats.length);
  }, [totals, completed]);

  const handleSelectLocation = useCallback((location: LocationDefinition) => {
    navigateTo(location.id);
  }, [navigateTo]);

  const handleResetConfirm = (confirm: boolean) => {
    setIsConfirmingReset(false);
    if (confirm) {
      resetToDefaults();
      navigateTo();
    }
  };

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInInput =
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable;

      // / — focus search (when not already in an input)
      if (e.key === '/' && !isInInput) {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }

      // Escape — blur search
      if (e.key === 'Escape' && isSearchFocused) {
        searchInputRef.current?.blur();
        return;
      }

      // Enter — blur search and select first result
      if (e.key === 'Enter' && isSearchFocused) {
        e.preventDefault();
        searchInputRef.current?.blur();
        if (displayedLocations.length > 0) {
          handleSelectLocation(displayedLocations[0]);
          listRef.current?.scrollToRow({ index: 0, align: 'auto' });
        }
        return;
      }

      // Arrow keys / j / k — navigate list (only when search is not focused)
      if (!isInInput) {
        let nextIndex = selectedIndex;
        if (e.key === 'ArrowDown' || e.key === 'j') {
          nextIndex = selectedIndex < 0 ? 0 : Math.min(selectedIndex + 1, displayedLocations.length - 1);
        } else if (e.key === 'ArrowUp' || e.key === 'k') {
          nextIndex = selectedIndex < 0 ? 0 : Math.max(selectedIndex - 1, 0);
        } else {
          return;
        }
        if (nextIndex !== selectedIndex && displayedLocations[nextIndex]) {
          e.preventDefault();
          handleSelectLocation(displayedLocations[nextIndex]);
          listRef.current?.scrollToRow({ index: nextIndex, align: 'smart' });
        }
      }
    },
    [isSearchFocused, displayedLocations, selectedIndex, listRef, handleSelectLocation],
  );

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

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

  const detailContent = selectedLocation ? (
    <LocationDetail
      location={selectedLocation}
      status={locations[selectedLocation.id] || 'undiscovered'}
      onStatusChange={(status) => setLocationStatus(selectedLocation.id, status)}
      completedQuests={completedQuests}
      foundSkillBooks={foundSkillBooks}
      investedMerchants={investedMerchants}
      acquiredItems={acquiredItems}
      acquiredPowers={acquiredPowers}
      purchasedHouses={purchasedHouses}
      purchasedHorses={purchasedHorses}
      collectedNirnroots={collectedNirnroots}
      spokenBeggars={spokenBeggars}
      onToggleQuest={(name) => toggleQuestCompleted(name)}
      onToggleSkillBook={(title) => toggleSkillBookFound(selectedLocation.id, title)}
      onToggleMerchant={(name) => toggleMerchantInvested(selectedLocation.id, name)}
      onToggleItem={(name) => toggleItemAcquired(selectedLocation.id, name)}
      onTogglePower={(name) => togglePowerAcquired(selectedLocation.id, name)}
      onToggleHouse={(name) => toggleHousePurchased(selectedLocation.id, name)}
      onToggleHorse={(name) => toggleHorsePurchased(name)}
      onToggleNirnroot={(desc) => toggleNirnrootCollected(selectedLocation.id, desc)}
      onToggleBeggar={(name) => toggleBeggarSpoken(selectedLocation.id, name)}
      unofficialPatch={unofficialPatch}
      activeDLCFilters={activeDLCFilters}
      completionScope={activeCompletionScope}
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
      <Typography variant="body2">Select a location to view details</Typography>
    </Box>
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
            sx={{
              fontSize: '1rem',
              fontWeight: 'bold',
              color: 'secondary.main',
            }}
          >
            Oblivion Wayshrine
          </Typography>

          <Box sx={{ flex: 1 }} />

          <Chip
            label={`${overallPercent}%`}
            size="small"
            icon={isMobile ? undefined : <span style={{ fontSize: '0.7rem', marginLeft: 8 }}>Completion</span>}
            onClick={() => setCompletionDialogOpen(true)}
            sx={{
              fontSize: '0.7rem',
              color: 'text.secondary',
              borderColor: 'divider',
              cursor: 'pointer',
              '& .MuiChip-icon': { color: 'text.secondary' },
            }}
            variant="outlined"
          />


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
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                  Filters
                </Typography>
                <IconButton size="small" onClick={() => setFilterPanelOpen(false)}>
                  <Close fontSize="small" />
                </IconButton>
              </Box>
              <LocationFilters
                activeFilters={activeFilters}
                onToggleFilter={toggleTypeFilter}
                activeStatusFilters={activeStatusFilters}
                onToggleStatusFilter={toggleStatusFilter}
                activeDLCFilters={activeDLCFilters}
                onToggleDLCFilter={toggleDLCFilter}
                activeInhabitantFilters={activeInhabitantFilters}
                onToggleInhabitantFilter={toggleInhabitantFilter}
              />
              {hasActiveFilters && (
                <Button
                  size="small"
                  onClick={clearFilters}
                  sx={{
                    mt: 1.5,
                    fontSize: '0.7rem',
                    textTransform: 'none',
                    color: 'text.secondary',
                  }}
                >
                  Clear filters
                </Button>
              )}
            </Box>
          </Collapse>
        )}

        {/* Location List */}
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
          <LocationList
            displayedLocations={displayedLocations}
            locations={locations}
            selectedId={selectedLocation?.id ?? null}
            onSelect={handleSelectLocation}
            onToggleFilter={() => setFilterPanelOpen((prev) => !prev)}
            hasActiveFilters={hasActiveFilters}
            inputValue={searchInputValue}
            onInputChange={handleSearchInputChange}
            searchInputRef={searchInputRef}
            onSearchFocus={() => setIsSearchFocused(true)}
            onSearchBlur={() => setIsSearchFocused(false)}
            listRef={listRef}
          />
        </Box>

        {/* Detail Panel - Desktop */}
        {!isMobile && (
          <Box sx={{ flex: 1, overflow: 'auto' }}>{detailContent}</Box>
        )}

        {/* Detail Drawer - Mobile */}
        {isMobile && (
          <Drawer
            anchor="right"
            open={mobileDetailOpen}
            onClose={() => navigateTo()}
            transitionDuration={{ enter: 250, exit: 200 }}
            PaperProps={{
              sx: {
                width: '100%',
                backgroundColor: 'background.default',
              },
            }}
          >
            <Box sx={{ p: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
              <IconButton onClick={() => navigateTo()} size="small">
                <ArrowBack />
              </IconButton>
            </Box>
            {displayedLocation ? (
              <LocationDetail
                location={displayedLocation}
                status={locations[displayedLocation.id] || 'undiscovered'}
                onStatusChange={(status) => setLocationStatus(displayedLocation.id, status)}
                completedQuests={completedQuests}
                foundSkillBooks={foundSkillBooks}
                investedMerchants={investedMerchants}
                acquiredItems={acquiredItems}
                acquiredPowers={acquiredPowers}
                purchasedHouses={purchasedHouses}
                purchasedHorses={purchasedHorses}
                collectedNirnroots={collectedNirnroots}
                spokenBeggars={spokenBeggars}
                onToggleQuest={(name) => toggleQuestCompleted(name)}
                onToggleSkillBook={(title) => toggleSkillBookFound(displayedLocation.id, title)}
                onToggleMerchant={(name) => toggleMerchantInvested(displayedLocation.id, name)}
                onToggleItem={(name) => toggleItemAcquired(displayedLocation.id, name)}
                onTogglePower={(name) => togglePowerAcquired(displayedLocation.id, name)}
                onToggleHouse={(name) => toggleHousePurchased(displayedLocation.id, name)}
                onToggleHorse={(name) => toggleHorsePurchased(name)}
                onToggleNirnroot={(desc) => toggleNirnrootCollected(displayedLocation.id, desc)}
                onToggleBeggar={(name) => toggleBeggarSpoken(displayedLocation.id, name)}
                unofficialPatch={unofficialPatch}
                activeDLCFilters={activeDLCFilters}
                completionScope={activeCompletionScope}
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
            <LocationFilters
              activeFilters={activeFilters}
              onToggleFilter={toggleTypeFilter}
              activeStatusFilters={activeStatusFilters}
              onToggleStatusFilter={toggleStatusFilter}
              activeDLCFilters={activeDLCFilters}
              onToggleDLCFilter={toggleDLCFilter}
              activeInhabitantFilters={activeInhabitantFilters}
              onToggleInhabitantFilter={toggleInhabitantFilter}
            />
            {hasActiveFilters && (
              <Button
                size="small"
                onClick={clearFilters}
                sx={{
                  mt: 1.5,
                  fontSize: '0.7rem',
                  textTransform: 'none',
                  color: 'text.secondary',
                }}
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
        description="This will reset all locations to their default state. Cities will be marked as discovered, and all other locations will be marked as undiscovered."
        handleClose={handleResetConfirm}
      />

      <CompletionDialog
        open={completionDialogOpen}
        onClose={() => setCompletionDialogOpen(false)}
        onReset={() => setIsConfirmingReset(true)}
        totals={totals}
        completed={completed}
        overallPercent={overallPercent}
        completionScope={completionScope}
        onToggleCompletionScope={toggleCompletionScope}
        unofficialPatch={unofficialPatch}
        onToggleUnofficialPatch={toggleUnofficialPatch}
      />
    </Box>
  );
}

export default function Wayshrine({ locationId }: { locationId?: string }) {
  return (
    <StyledEngineProvider injectFirst>
      <ThemeProvider theme={theme}>
        <WayshrineContent locationId={locationId} />
      </ThemeProvider>
    </StyledEngineProvider>
  );
}
