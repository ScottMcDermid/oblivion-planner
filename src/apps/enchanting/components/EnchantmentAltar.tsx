'use client';

import React, { useState } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { AppBar, Box, Button, InputAdornment, Snackbar, StyledEngineProvider, TextField, Toolbar, Typography } from '@mui/material';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import ShareIcon from '@mui/icons-material/Share';

import theme from '@/apps/enchanting/theme';
import { useShareEnchantment } from '@/apps/enchanting/hooks/useShareEnchantment';
import type { EnchantmentData } from '@/apps/enchanting/utils/enchantmentCodec';

import SpellEffectSelector from '@/apps/enchanting/components/SpellEffectSelector';
import EffectFilterDrawer from '@/apps/enchanting/components/EffectFilterDrawer';
import {
  getMagickaCost,
  MIN_DURATION,
  MIN_MAGNITUDE,
  MIN_LEVEL_MAGNITUDE,
  lockLevels,
  magnitudeByLockLevel,
  attributes,
  skills as selectableSkills,
  spellEffectDefinitionById,
  type School,
  type SpellEffectDefinition,
  type SpellEffectDefinitionId,
} from '@/apps/enchanting/utils/spellEffectUtils';

import { useEnchantmentStore } from '@/apps/enchanting/data/enchantmentStore';
import ActiveSpellEffects, { EffectsSkeleton } from '@/apps/enchanting/components/ActiveSpellEffects';
import ConfirmDialog from '@/apps/enchanting/components/ConfirmDialog';
import { SoulGemSelector } from '@/apps/enchanting/components/SoulGemSelector';
import SigilStoneTierSlider from '@/apps/enchanting/components/SigilStoneTierSlider';
import { useHydrated } from '@/apps/enchanting/hooks/useHydrated';
import { cn } from '@/apps/enchanting/utils/cn';

import NavMenuButton from '@/components/shell/NavMenuButton';
import SiteFooter from '@/components/shell/SiteFooter';

function createDefaultEffect(definition: SpellEffectDefinition) {
  const magnitude = definition.availableParameters.includes('Magnitude')
    ? definition.selectableLockLevel
      ? magnitudeByLockLevel[lockLevels[0]]
      : definition.isLevelBasedMagnitude
        ? MIN_LEVEL_MAGNITUDE
        : MIN_MAGNITUDE
    : 0;
  const area = 0;
  const duration = definition.availableParameters.includes('Duration') ? MIN_DURATION : 0;

  const magickaCost = getMagickaCost({
    baseCost: definition.baseCost,
    isLevelBasedMagnitude: definition.isLevelBasedMagnitude,
    magnitude,
    area,
    duration,
  });

  return {
    id: definition.id,
    magnitude,
    area,
    duration,
    magickaCost,
    ...(definition.selectableAttribute && { attribute: attributes[0] }),
    ...(definition.selectableSkill && { skill: selectableSkills[0] }),
    ...(definition.selectableLockLevel && { lockLevel: lockLevels[0] }),
  };
}

const MAX_ITEM_NAME_LENGTH = 64;

export default function EnchantmentAltar({ sharedEnchantment }: { sharedEnchantment?: EnchantmentData }) {
  const isViewOnly = !!sharedEnchantment;
  const {
    addedEffects,
    equipmentType,
    itemName,
    sigilStoneId,
    sigilStonePatchEnabled,
    actions: { addSpellEffect, resetEnchantment, removeSpellEffect, toggleEquipmentType, loadEnchantment, setItemName, setSigilStone, setSigilStonePatchEnabled },
  } = useEnchantmentStore();
  const { copyShareUrl } = useShareEnchantment();
  const hydrated = useHydrated();
  const [expandedEffectId, setExpandedEffectId] = useState<string | null>(null);
  const [isConfirmingReset, setIsConfirmingReset] = useState(false);
  const [isConfirmingEquipmentToggle, setIsConfirmingEquipmentToggle] = useState(false);
  const [pendingSigilStoneId, setPendingSigilStoneId] = useState<string | null>(null);
  const [snackbarMessage, setSnackbarMessage] = useState<string | null>(null);

  // Filter drawer state
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [showSigilStones, setShowSigilStones] = useState(sigilStoneId !== null);
  const [schoolFilter, setSchoolFilter] = useState<School | null>(null);

  const handleModeChange = (mode: 'effects' | 'sigil-stones') => {
    const next = mode === 'sigil-stones';
    setShowSigilStones(next);
    // Switching away from sigil stones clears the active stone
    if (!next && sigilStoneId !== null) {
      setSigilStone(null);
    }
  };

  const handleReset = (confirm: boolean) => {
    if (confirm) {
      resetEnchantment();
      setExpandedEffectId(null);
    }
    setIsConfirmingReset(false);
  };

  const handleEquipmentToggle = (confirm: boolean) => {
    if (confirm) {
      toggleEquipmentType();
      setExpandedEffectId(null);
    }
    setIsConfirmingEquipmentToggle(false);
  };

  const handleSigilStoneSelect = (confirm: boolean) => {
    if (confirm) {
      setSigilStone(pendingSigilStoneId);
    }
    setPendingSigilStoneId(null);
  };

  const handleShare = async () => {
    const success = await copyShareUrl();
    setSnackbarMessage(success ? 'Link copied to clipboard!' : 'Failed to copy link');
  };

  const handleCopyToMyAltar = () => {
    if (!sharedEnchantment) return;
    loadEnchantment({
      addedEffects: sharedEnchantment.effects,
      equipmentType: sharedEnchantment.equipmentType,
      soulGem: sharedEnchantment.soulGem,
      sigilStoneId: sharedEnchantment.sigilStoneId ?? null,
      sigilStoneTier: sharedEnchantment.sigilStoneTier,
      sigilStonePatchEnabled: sharedEnchantment.sigilStonePatchEnabled,
    });
    setSnackbarMessage('Enchantment copied to your altar!');
    window.location.href = '/enchanting';
  };

  return (
    <StyledEngineProvider injectFirst>
      <ThemeProvider theme={theme}>
        <CssBaseline />

        {/* Shared enchantment banner */}
        {isViewOnly && (
          <div className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-2 bg-yellow-900/80 px-4 py-2 text-sm text-yellow-200">
            <span>
              {sharedEnchantment?.name
                ? <><b>Viewing: </b><strong>{sharedEnchantment.name}</strong></>
                : 'Viewing a shared enchantment'}
            </span>
            <div className="flex gap-2">
              <Button
                size="small"
                variant="contained"
                color="secondary"
                onClick={handleCopyToMyAltar}
                className="text-xs normal-case"
              >
                Copy to my altar
              </Button>
              <Button
                size="small"
                variant="outlined"
                href="/enchanting"
                className="border-yellow-200/50 text-xs normal-case text-yellow-200"
              >
                Back to my altar
              </Button>
            </div>
          </div>
        )}

        <AppBar position="static" sx={{ backgroundColor: 'background.paper' }} elevation={1}>
          <Toolbar variant="dense" sx={{ gap: 1, overflow: 'hidden' }}>
            <NavMenuButton />
            <Typography
              variant="h6"
              noWrap
              sx={{ fontSize: '1rem', fontWeight: 'bold', color: 'secondary.main' }}
            >
              Oblivion Enchantment Altar
            </Typography>
            <Box sx={{ flex: 1 }} />
            {!isViewOnly && (
              <>
                {(addedEffects.length > 0 || sigilStoneId !== null) && (
                  <>
                    <Button
                      size="small"
                      aria-label="Share Enchantment"
                      onClick={handleShare}
                      sx={{ minWidth: 0, px: { xs: '6px', sm: undefined } }}
                    >
                      <ShareIcon fontSize="small" />
                      <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' }, ml: 0.5 }}>Share</Box>
                    </Button>
                    <Button
                      size="small"
                      color="error"
                      aria-label="Reset Enchantment"
                      onClick={() => setIsConfirmingReset(true)}
                      sx={{ minWidth: 0, px: { xs: '6px', sm: undefined } }}
                    >
                      <RestartAltIcon fontSize="small" />
                      <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' }, ml: 0.5 }}>Reset</Box>
                    </Button>
                  </>
                )}
              </>
            )}
          </Toolbar>
        </AppBar>

        <Box sx={{
          display: 'flex',
          height: 'calc(100vh - 48px)',
          overflow: 'hidden',
        }}>
          {/* Filter drawer — persistent on xl desktop, Dialog on smaller screens */}
          {!isViewOnly && (
            <EffectFilterDrawer
              open={filterDrawerOpen}
              onClose={() => setFilterDrawerOpen(false)}
              schoolFilter={schoolFilter}
              onSchoolFilterChange={setSchoolFilter}
              sigilStonePatchEnabled={sigilStonePatchEnabled}
              onSigilStonePatchChange={setSigilStonePatchEnabled}
            />
          )}

          {/* Main content column — fills viewport height, shrinks when drawer opens */}
          <div className="flex min-w-0 flex-1 flex-col bg-inherit transition-all duration-[225ms] ease-[cubic-bezier(0.4,0,0.2,1)] overflow-hidden">
            <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col overflow-hidden bg-inherit px-2">
          <div className="flex w-full flex-1 flex-col gap-4 bg-inherit pt-4 overflow-hidden sm:flex-row sm:overflow-y-auto">
            {/* Spell effect selector (hidden in view-only mode) */}
            {!isViewOnly && (
              <div className="flex flex-[0_0_55%] min-h-0 flex-shrink-0 flex-col sm:flex-none sm:sticky sm:top-14 sm:overflow-visible sm:max-h-[calc(100vh-3.5rem)] sm:max-w-80">
                <SpellEffectSelector
                  onEffectSelect={(effect) => {
                    if (equipmentType === 'Worn') {
                      const defaultEffect = createDefaultEffect(effect);
                      addSpellEffect({
                        ...defaultEffect,
                        magnitude: 0,
                        area: 0,
                        duration: 0,
                        magickaCost: effect.baseCost,
                      });
                      if (effect.selectableAttribute || effect.selectableSkill || effect.selectableLockLevel) {
                        setExpandedEffectId(effect.id);
                      }
                      return;
                    }
                    const defaultEffect = createDefaultEffect(effect);
                    addSpellEffect(defaultEffect);
                    setExpandedEffectId(effect.id);
                  }}
                  equipmentType={equipmentType}
                  onEquipmentTypeChange={() =>
                    addedEffects.length > 0
                      ? setIsConfirmingEquipmentToggle(true)
                      : toggleEquipmentType()
                  }
                  showSigilStones={showSigilStones}
                  onModeChange={(next) => handleModeChange(next ? 'sigil-stones' : 'effects')}
                  onSigilStoneSelect={(id) => {
                    if (id !== null && addedEffects.length > 0) {
                      setPendingSigilStoneId(id);
                    } else {
                      setSigilStone(id);
                    }
                  }}
                  schoolFilter={schoolFilter}
                  onToggleFilterDrawer={() => setFilterDrawerOpen((prev) => !prev)}
                />
              </div>
            )}

            <div className={cn(
              'flex-1 min-h-0 overflow-y-auto bg-inherit lg:max-w-full',
              isViewOnly && 'mx-auto max-w-4xl',
            )}>
              {(sigilStoneId !== null || showSigilStones) ? <SigilStoneTierSlider /> : <SoulGemSelector />}
              {isViewOnly ? (
                <>
                  {sharedEnchantment?.name && (
                    <h2 className="mb-4 text-center text-2xl font-semibold text-gray-100">
                      {sharedEnchantment.name}
                    </h2>
                  )}
                  <ActiveSpellEffects
                    expandedEffectId={null}
                    onToggleExpand={() => {}}
                  />
                </>
              ) : (
                <>
                  {!hydrated && <EffectsSkeleton />}
                  <div className={cn(
                    'transition-opacity duration-200',
                    hydrated ? 'opacity-100' : 'h-0 overflow-hidden opacity-0',
                  )}>
                    <div className="mb-4">
                      <TextField
                        fullWidth
                        variant="outlined"
                        size="small"
                        placeholder="Unnamed Item"
                        label="Item Name"
                        value={itemName}
                        onChange={(e) => setItemName(e.target.value.slice(0, MAX_ITEM_NAME_LENGTH))}
                        slotProps={{
                          input: {
                            endAdornment: (
                              <InputAdornment position="end">
                                <span className="text-xs text-gray-500">
                                  {itemName.length}/{MAX_ITEM_NAME_LENGTH}
                                </span>
                              </InputAdornment>
                            ),
                          },
                        }}
                      />
                    </div>
                    <ActiveSpellEffects
                      expandedEffectId={expandedEffectId}
                      onToggleExpand={(id) => {
                        if (equipmentType === 'Worn') {
                          const def = spellEffectDefinitionById[id as SpellEffectDefinitionId];
                          if (def.selectableAttribute || def.selectableSkill || def.selectableLockLevel) {
                            setExpandedEffectId((prev) => (prev === id ? null : id));
                          } else {
                            removeSpellEffect(addedEffects.find((e) => e.id === id)!);
                          }
                          return;
                        }
                        setExpandedEffectId((prev) => (prev === id ? null : id));
                      }}
                    />
                  </div>
                </>
              )}
            </div>

          </div>
            </div>
          </div>
        </Box>
        <SiteFooter className="mt-16" />

        {!isViewOnly && (
          <>
            <ConfirmDialog
              open={isConfirmingReset}
              description="This will delete all enchantment effects"
              handleClose={handleReset}
            />

            <ConfirmDialog
              open={isConfirmingEquipmentToggle}
              description="This will delete all enchantment effects"
              handleClose={handleEquipmentToggle}
            />

            <ConfirmDialog
              open={pendingSigilStoneId !== null}
              description="This will delete all enchantment effects"
              handleClose={handleSigilStoneSelect}
            />
          </>
        )}

        <Snackbar
          open={snackbarMessage !== null}
          autoHideDuration={3000}
          onClose={() => setSnackbarMessage(null)}
          message={snackbarMessage}
        />
      </ThemeProvider>
    </StyledEngineProvider>
  );
}
