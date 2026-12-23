'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import PersonIcon from '@mui/icons-material/Person';

import ImportContacts from '@mui/icons-material/ImportContacts';
import ShareIcon from '@mui/icons-material/Share';
import Skeleton from '@mui/material/Skeleton';
import { AppBar, Box, Button, Drawer, Snackbar, StyledEngineProvider, Toolbar, Typography, useMediaQuery } from '@mui/material';

import { useShareBuild } from '@/apps/planner/hooks/useShareBuild';
import { type BuildData } from '@/apps/planner/utils/buildCodec';

import theme from '@/apps/planner/theme';

import type { Level, LevelUp } from '@/apps/planner/utils/levelUtils';

import LevelRow from '@/apps/planner/components/LevelRow';
import ModifyLevelRow from '@/apps/planner/components/ModifyLevelRow';
import ConfirmDialog from '@/apps/planner/components/ConfirmDialog';
import CharacterDialog, { CHARACTER_DRAWER_WIDTH } from '@/apps/planner/components/CharacterDialog';
import CharacterSummary from '@/apps/planner/components/CharacterSummary';
import AbilitiesDialog from '@/apps/planner/components/AbilitiesDialog';

import { useCharacterStore } from '@/apps/planner/data/characterStore';

import attributes, { shorthandByAttribute } from '@/apps/planner/utils/attributeUtils';
import { applyLevelUpToLevel, getBaseLevel } from '@/apps/planner/utils/levelUtils';
import { getSkillsSetTemplate, type SkillsSet } from '@/apps/planner/utils/skillUtils';
import { abilities as abilitiesData } from '@/apps/planner/utils/abilityUtils';
import RemasteredModifyLevelRow from '@/apps/planner/components/RemasteredModifyLevelRow';
import RemasteredLevelRow from '@/apps/planner/components/RemasteredLevelRow';

import NavMenuButton from '@/components/shell/NavMenuButton';
import SiteFooter from '@/components/shell/SiteFooter';

interface PlannerProps {
  sharedBuild?: BuildData;
}

export default function Planner({ sharedBuild }: PlannerProps) {
  const isViewOnly = !!sharedBuild;

  // --- Store state (used when NOT in view-only mode) ---
  const {
    remastered: storeRemastered,
    abilityModifiers: storeAbilityModifiers,
    isFirstVisit,
    race: storeRace,
    gender: storeGender,
    birthsign: storeBirthsign,
    specialization: storeSpecialization,
    favoredAttributes: storeFavoredAttributes,
    majorSkills: storeMajorSkills,
    currentLevel,
    currentLevelUp,
    levels: storeLevels,
    levelUps: storeLevelUps,
    actions: { setCharacterData, setLevelUp, removeLevel, setLevels, resetLevels },
  } = useCharacterStore();

  // --- Compute shared build's abilityModifiers ---
  const sharedAbilityModifiers = useMemo(() => {
    if (!sharedBuild) return getSkillsSetTemplate();
    const mods: SkillsSet = getSkillsSetTemplate();
    for (const abilityName of sharedBuild.activeAbilities) {
      const abilityMods = abilitiesData[abilityName];
      if (abilityMods) {
        for (const [skill, value] of Object.entries(abilityMods)) {
          mods[skill as keyof SkillsSet] += value as number;
        }
      }
    }
    return mods;
  }, [sharedBuild]);

  // --- Compute shared build's levels ---
  const sharedLevels = useMemo(() => {
    if (!sharedBuild) return [];
    const baseLevel = getBaseLevel(
      sharedBuild.race,
      sharedBuild.gender,
      sharedBuild.birthsign,
      sharedBuild.specialization,
      sharedBuild.favoredAttributes,
      sharedBuild.majorSkills,
    );
    return sharedBuild.levelUps.reduce(
      (levels: Level[], levelUp, i) => [
        ...levels,
        applyLevelUpToLevel(levels[i], levelUp, sharedBuild.remastered),
      ],
      [baseLevel],
    );
  }, [sharedBuild]);

  // --- Select which data to render ---
  const remastered = isViewOnly ? sharedBuild!.remastered : storeRemastered;
  const abilityModifiers = isViewOnly ? sharedAbilityModifiers : storeAbilityModifiers;
  const levels = isViewOnly ? sharedLevels : storeLevels;
  const levelUps = isViewOnly ? sharedBuild!.levelUps : storeLevelUps;

  // --- UI state ---
  const [isCharacterCreationOpen, setIsCharacterCreationOpen] = useState<boolean>(false);
  const [isAbilitiesOpen, setIsAbilitiesOpen] = useState<boolean>(false);
  const [isConfirmingReset, setIsConfirmingReset] = useState<boolean>(false);
  const [isConfirmingRemastered, setIsConfirmingRemastered] = useState<boolean>(false);
  const [modifyingLevel, setModifyingLevel] = useState<number | null>(null);
  const [removingLevel, setRemovingLevel] = useState<number | null>(null);
  const [shareSnackbar, setShareSnackbar] = useState<string | null>(null);

  const { copyShareUrl } = useShareBuild();

  const handleShare = async () => {
    const success = await copyShareUrl();
    setShareSnackbar(success ? 'Link copied to clipboard!' : 'Failed to copy link');
  };

  const handleCopyToMyPlanner = () => {
    if (!sharedBuild) return;
    setCharacterData({
      characterName: sharedBuild.characterName ?? '',
      remastered: sharedBuild.remastered,
      race: sharedBuild.race,
      gender: sharedBuild.gender,
      birthsign: sharedBuild.birthsign,
      specialization: sharedBuild.specialization,
      favoredAttributes: sharedBuild.favoredAttributes,
      majorSkills: sharedBuild.majorSkills,
      activeAbilities: sharedBuild.activeAbilities,
      abilityModifiers: sharedAbilityModifiers,
      levelUps: sharedBuild.levelUps,
      isFirstVisit: false,
    });
    setShareSnackbar('Build copied to your planner!');
    // Navigate to the main page so the user is now editing their own copy
    window.location.href = '/planner';
  };

  const commitLevelUp = (levelUp: LevelUp, level?: number): void => {
    setLevelUp(levelUp, level);
    setModifyingLevel(null);
  };
  const promptConfirmRemoveLevel = (level: number) => {
    setRemovingLevel(level);
  };
  const handleRemoveLevel = (confirm: boolean) => {
    if (confirm && removingLevel) {
      removeLevel(removingLevel);
    }
    setRemovingLevel(null);
  };

  const handleRemasteredToggle = (confirm: boolean) => {
    if (confirm) {
      setCharacterData({ remastered: !storeRemastered });
      resetLevels();
    }
    setIsConfirmingRemastered(false);
  };

  const handleReset = (confirm: boolean) => {
    if (confirm) {
      resetLevels();
    }
    setIsConfirmingReset(false);
  };

  // First visit: open character creation dialog (only in editable mode)
  useEffect(() => {
    if (isViewOnly) return;
    if (useCharacterStore.persist.hasHydrated() && useCharacterStore.getState().isFirstVisit) {
      setIsCharacterCreationOpen(true);
      setCharacterData({ isFirstVisit: false });
    }
  }, [isFirstVisit, setCharacterData, isViewOnly]);

  // Compute levels from levelUps (only in editable mode)
  useEffect(() => {
    if (isViewOnly) return;
    setLevels(
      storeLevelUps.reduce(
        (levels: Level[], levelUp, i) => [
          ...levels,
          applyLevelUpToLevel(levels[i], levelUp, storeRemastered),
        ],
        [getBaseLevel(storeRace, storeGender, storeBirthsign, storeSpecialization, storeFavoredAttributes, storeMajorSkills)],
      ),
    );
  }, [
    storeRace,
    storeGender,
    storeBirthsign,
    storeSpecialization,
    storeFavoredAttributes,
    storeLevelUps,
    storeMajorSkills,
    setLevels,
    storeRemastered,
    isViewOnly,
  ]);

  const handleLevelUpChange = (levelUp: LevelUp) => setCharacterData({ currentLevelUp: levelUp });
  const handleCommitLevelUp = (levelUp: LevelUp) =>
    modifyingLevel !== null ? commitLevelUp(levelUp, modifyingLevel) : commitLevelUp(levelUp);

  const isLargeScreen = useMediaQuery('(min-width: 1024px)');
  const isLargeWithDrawer = useMediaQuery(`(min-width: ${1024 + CHARACTER_DRAWER_WIDTH}px)`);
  const isDrawerOpen = isLargeScreen && (isViewOnly || isCharacterCreationOpen);
  const isCompactSkills = isDrawerOpen && !isLargeWithDrawer;

  return (
    <StyledEngineProvider injectFirst>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AppBar position="static" sx={{ backgroundColor: 'background.paper' }} elevation={1}>
          <Toolbar variant="dense" sx={{ gap: 1, overflow: 'hidden' }}>
              <NavMenuButton />

              <Typography
                variant="h6"
                noWrap
                sx={{ fontSize: '1rem', fontWeight: 'bold', color: 'secondary.main' }}
              >
                Oblivion Planner
              </Typography>

              <Box sx={{ flex: 1 }} />

              {!isViewOnly && (
                <>
                  <Button
                    size="small"
                    aria-label="Share Build"
                    onClick={handleShare}
                    sx={{ minWidth: 0, px: { xs: '6px', sm: undefined } }}
                  >
                    <ShareIcon fontSize="small" />
                    <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' }, ml: 0.5 }}>Share</Box>
                  </Button>
                  <Button
                    size="small"
                    aria-label="Abilities"
                    onClick={() => setIsAbilitiesOpen(true)}
                    sx={{ minWidth: 0, px: { xs: '6px', sm: undefined } }}
                  >
                    <ImportContacts fontSize="small" />
                    <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' }, ml: 0.5 }}>Abilities</Box>
                  </Button>
                  <Button
                    variant="contained"
                    size="small"
                    aria-label="Character Creation"
                    onClick={() => setIsCharacterCreationOpen(!isCharacterCreationOpen)}
                    sx={{ minWidth: 0, px: { xs: '6px', sm: undefined } }}
                  >
                    <PersonIcon fontSize="small" />
                    <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' }, ml: 0.5 }}>Character</Box>
                  </Button>
                </>
              )}
            </Toolbar>
          </AppBar>

          <Box sx={{ display: 'flex', height: 'calc(100vh - 48px)', overflow: 'hidden' }}>
          <div className="flex min-w-0 flex-1 flex-col overflow-x-hidden overflow-y-auto bg-inherit">
          <div className="flex min-h-full flex-1 flex-col place-items-center">

          {/* Shared Build Banner */}
          {isViewOnly && (
            <div className="sticky top-0 z-20 flex w-full items-center justify-between bg-yellow-900/80 px-4 py-2 text-sm text-yellow-200 backdrop-blur-sm">
              <span>Viewing a shared build</span>
              <div className="flex gap-2">
                <Button
                  size="small"
                  variant="contained"
                  color="secondary"
                  onClick={handleCopyToMyPlanner}
                >
                  Copy to my planner
                </Button>
                <Button
                  size="small"
                  variant="outlined"
                  color="inherit"
                  href="/planner"
                >
                  Back to my build
                </Button>
              </div>
            </div>
          )}

          {/* Inline character summary for small screens in view-only mode */}
          {isViewOnly && !isLargeScreen && (
            <div className="w-full border-b border-gray-700 px-4 py-4">
              <CharacterSummary
                characterName={sharedBuild!.characterName}
                race={sharedBuild!.race}
                gender={sharedBuild!.gender}
                birthsign={sharedBuild!.birthsign}
                specialization={sharedBuild!.specialization}
                favoredAttributes={sharedBuild!.favoredAttributes}
                majorSkills={sharedBuild!.majorSkills}
                activeAbilities={sharedBuild!.activeAbilities}
                remastered={sharedBuild!.remastered}
              />
            </div>
          )}

          {/* Table Header */}
          <div
            className="sticky top-0 z-10 grid w-full max-w-8xl grid-cols-[3rem_1fr_1fr_1fr_1fr_1fr_1fr_1fr_1fr_1fr] place-items-center bg-inherit shadow-lg sm:grid-cols-[5rem_1fr_1fr_1fr_1fr_1fr_1fr_1fr_1fr_1fr] xl:grid-cols-[5rem_1fr_1fr_1fr_1fr_1fr_1fr_1fr_1fr_1fr_1fr_1fr_1fr_1fr]"
            style={{ gridAutoRows: 'minmax(3rem, auto)' }}
          >
            <div className="sm:text-lg">
              <span className="inline lg:hidden">LVL</span>
              <span className="hidden lg:inline">Level</span>
            </div>
            {attributes.map((attribute) => (
              <div className="sm:text-lg" key={attribute}>
                <span className="inline lg:hidden">{shorthandByAttribute[attribute]}</span>
                <span className="hidden lg:inline">{attribute}</span>
              </div>
            ))}
            <div className="px0 hidden xl:block">Health</div>
            <div className="px0 hidden xl:block">Magicka</div>
            <div className="px0 hidden xl:block">Stamina</div>
            <div className="px0 hidden xl:block">Encumbrance</div>

            {/* Padding for modify level row */}
            <div></div>
          </div>

          {/* Table Body */}
          <div
            className="grid w-full max-w-8xl grid-cols-[3rem_1fr_1fr_1fr_1fr_1fr_1fr_1fr_1fr_1fr] place-items-center sm:grid-cols-[5rem_1fr_1fr_1fr_1fr_1fr_1fr_1fr_1fr_1fr] xl:grid-cols-[5rem_1fr_1fr_1fr_1fr_1fr_1fr_1fr_1fr_1fr_1fr_1fr_1fr_1fr]"
            style={{ gridAutoRows: 'minmax(3rem, auto)' }}
          >
            {levels.length > 0 ? (
              levels.map((level, i) =>
                !isViewOnly && modifyingLevel !== null && modifyingLevel === level.level ? (
                  remastered ? (
                    <RemasteredModifyLevelRow
                      key={level.level}
                      abilities={abilityModifiers}
                      level={levels[i - 1]}
                      levelUp={levelUps[level.level - 2]}
                      compact={isCompactSkills}
                      onCommitLevelUp={handleCommitLevelUp}
                      onCancelHandler={() => setModifyingLevel(null)}
                    />
                  ) : (
                    <ModifyLevelRow
                      key={level.level}
                      abilities={abilityModifiers}
                      level={levels[i - 1]}
                      levelUp={levelUps[level.level - 2]}
                      compact={isCompactSkills}
                      onCommitLevelUp={handleCommitLevelUp}
                      onCancelHandler={() => setModifyingLevel(null)}
                    />
                  )
                ) : remastered ? (
                  <RemasteredLevelRow
                    key={level.level}
                    level={level}
                    {...(!isViewOnly && level.level > 1
                      ? {
                          onRemoveHandler: () => promptConfirmRemoveLevel(level.level),
                          onModifyHandler: () => setModifyingLevel(level.level),
                        }
                      : {})}
                    previousLevel={levels[i - 1]}
                  />
                ) : (
                  <LevelRow
                    key={level.level}
                    abilities={abilityModifiers}
                    level={level}
                    {...(!isViewOnly && level.level > 1
                      ? {
                          onRemoveHandler: () => promptConfirmRemoveLevel(level.level),
                          onModifyHandler: () => setModifyingLevel(level.level),
                        }
                      : {})}
                    previousLevel={levels[i - 1]}
                  />
                ),
              )
            ) : (
              <>
                {[...Array(6)].map((_, row) => (
                  <React.Fragment key={row}>
                    <Skeleton variant="text" width={28} />
                    {[...Array(9)].map((__, col) => (
                      <Skeleton key={col} variant="text" width={32} />
                    ))}
                    <div className="hidden xl:block"><Skeleton variant="text" width={40} /></div>
                    <div className="hidden xl:block"><Skeleton variant="text" width={40} /></div>
                    <div className="hidden xl:block"><Skeleton variant="text" width={40} /></div>
                    <div className="hidden xl:block"><Skeleton variant="text" width={40} /></div>
                    <div />
                  </React.Fragment>
                ))}
              </>
            )}
          </div>

          {/* Table Footer — level-up editor (only in editable mode) */}
          {levels.length > 0 && !isViewOnly && (
            <div
              className="grid w-full max-w-8xl grid-cols-[3rem_1fr_1fr_1fr_1fr_1fr_1fr_1fr_1fr_1fr] place-items-center pb-24 sm:grid-cols-[5rem_1fr_1fr_1fr_1fr_1fr_1fr_1fr_1fr_1fr] xl:grid-cols-[5rem_1fr_1fr_1fr_1fr_1fr_1fr_1fr_1fr_1fr_1fr_1fr_1fr_1fr]"
              style={{ gridAutoRows: 'minmax(3rem, auto)' }}
            >
              {remastered ? (
                <RemasteredModifyLevelRow
                  abilities={abilityModifiers}
                  level={currentLevel}
                  levelUp={currentLevelUp}
                  compact={isCompactSkills}
                  onLevelUpChange={handleLevelUpChange}
                  onCommitLevelUp={handleCommitLevelUp}
                />
              ) : (
                <ModifyLevelRow
                  abilities={abilityModifiers}
                  level={currentLevel}
                  levelUp={currentLevelUp}
                  compact={isCompactSkills}
                  onLevelUpChange={handleLevelUpChange}
                  onCommitLevelUp={handleCommitLevelUp}
                />
              )}
            </div>
          )}

          </div>
          </div>

          {!isViewOnly && (
            <CharacterDialog
              open={isCharacterCreationOpen}
              remastered={remastered}
              levelsExist={levels.length > 1}
              handleClose={() => setIsCharacterCreationOpen(false)}
              onRemasteredToggle={() => {
                if (levels.length > 1) setIsConfirmingRemastered(true);
                else handleRemasteredToggle(true);
              }}
              onReset={() => setIsConfirmingReset(true)}
            />
          )}
          {isViewOnly && isLargeScreen && (
            <Drawer
              variant="persistent"
              anchor="right"
              open
              sx={{
                width: CHARACTER_DRAWER_WIDTH,
                flexShrink: 0,
                '& .MuiDrawer-paper': {
                  width: CHARACTER_DRAWER_WIDTH,
                  boxSizing: 'border-box',
                  display: 'flex',
                  flexDirection: 'column',
                  position: 'relative',
                  height: '100%',
                },
              }}
            >
              <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto p-4">
                <CharacterSummary
                  characterName={sharedBuild!.characterName}
                  race={sharedBuild!.race}
                  gender={sharedBuild!.gender}
                  birthsign={sharedBuild!.birthsign}
                  specialization={sharedBuild!.specialization}
                  favoredAttributes={sharedBuild!.favoredAttributes}
                  majorSkills={sharedBuild!.majorSkills}
                  activeAbilities={sharedBuild!.activeAbilities}
                  remastered={sharedBuild!.remastered}
                />
              </div>
            </Drawer>
          )}
          </Box>

          <SiteFooter />

        {!isViewOnly && (
          <>
            <ConfirmDialog open={removingLevel !== null} handleClose={handleRemoveLevel} />
            <ConfirmDialog
              open={isConfirmingReset}
              description="This will delete all levels"
              handleClose={handleReset}
            />
            <ConfirmDialog
              open={isConfirmingRemastered}
              description="This will delete all levels"
              handleClose={handleRemasteredToggle}
            />
            <AbilitiesDialog open={isAbilitiesOpen} handleClose={() => setIsAbilitiesOpen(false)} />
          </>
        )}
        <Snackbar
          open={shareSnackbar !== null}
          autoHideDuration={3000}
          onClose={() => setShareSnackbar(null)}
          message={shareSnackbar}
        />
      </ThemeProvider>
    </StyledEngineProvider>
  );
}
