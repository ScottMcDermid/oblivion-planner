'use client';

import React, { useMemo, useState } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { AppBar, Box, Button, InputAdornment, Snackbar, StyledEngineProvider, TextField, Toolbar, Typography } from '@mui/material';
import BookIcon from '@mui/icons-material/Book';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import ShareIcon from '@mui/icons-material/Share';

import theme from '@/apps/spells/theme';

import SpellEffectSelector from '@/apps/spells/components/SpellEffectSelector';
import ActiveSpellEffects, { EffectsSkeleton } from '@/apps/spells/components/ActiveSpellEffects';
import ActiveSpellSummary from '@/apps/spells/components/ActiveSpellSummary';
import CharacterSkillsDrawer from '@/apps/spells/components/CharacterSkillsDrawer';
import ConfirmDialog from '@/apps/spells/components/ConfirmDialog';

import { useSpellStore } from '@/apps/spells/data/spellStore';
import { useHydrated } from '@/apps/spells/hooks/useHydrated';
import { useShareSpell } from '@/apps/spells/hooks/useShareSpell';
import { type SpellData } from '@/apps/spells/utils/spellCodec';
import {
  applySkillMultiplier,
  getGoldCost,
  getMasteryFromMagickaCost,
  getMinLevelForMastery,
  spellEffectDefinitionById,
  type School,
  type SpellEffect,
} from '@/apps/spells/utils/spellEffectUtils';
import { cn } from '@/apps/spells/utils/cn';
import { schoolIcons, luckIcon as LuckIcon } from '@/apps/spells/utils/skillIcons';

import NavMenuButton from '@/components/shell/NavMenuButton';
import SiteFooter from '@/components/shell/SiteFooter';

function SharedSpellSummary({ sharedSpell }: { sharedSpell: SpellData }) {
  const { skills, luck, effects } = sharedSpell;

  const maxEffect = useMemo(
    () =>
      effects.reduce<SpellEffect | undefined>(
        (max, effect) =>
          !max || Math.floor(effect.magickaCost) > Math.floor(max.magickaCost) ? effect : max,
        undefined,
      ),
    [effects],
  );

  const school: School | null = useMemo(
    () => (maxEffect ? spellEffectDefinitionById[maxEffect.id].school : null),
    [maxEffect],
  );

  const mastery = useMemo(
    () => (maxEffect ? getMasteryFromMagickaCost(maxEffect.magickaCost) : null),
    [maxEffect],
  );

  const magickaCost = useMemo(
    () =>
      effects.reduce(
        (total, effect) =>
          total +
          applySkillMultiplier(
            effect.magickaCost,
            skills[spellEffectDefinitionById[effect.id].school],
            luck,
          ),
        0,
      ),
    [effects, skills, luck],
  );

  const minLevel = useMemo(
    () => (mastery ? getMinLevelForMastery(mastery) : 0),
    [mastery],
  );

  const goldCost = useMemo(() => getGoldCost(magickaCost), [magickaCost]);

  const relevantSchools = useMemo(
    () => Array.from(new Set(effects.map((e) => spellEffectDefinitionById[e.id].school))),
    [effects],
  );

  if (effects.length === 0) return null;

  return (
    <div className="w-full p-2 shadow-sm">
      {/* Relevant skills */}
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-400">
        {relevantSchools.map((s) => {
          const Icon = schoolIcons[s];
          return (
            <div key={s} className="flex items-center gap-1.5">
              <Icon className="text-base" />
              <span>
                {s}: {skills[s]}
              </span>
            </div>
          );
        })}
        <div className="flex items-center gap-1.5">
          <LuckIcon className="text-base" />
          <span>Luck: {luck}</span>
        </div>
      </div>

      {school && mastery && (
        <div
          className={cn(
            'mt-4 flex items-center justify-end gap-4 text-lg',
            minLevel > skills[school] && 'text-error',
          )}
        >
          {school} {mastery}
        </div>
      )}
      {school && minLevel > 0 && (
        <div
          className={cn(
            'flex items-center justify-end gap-4',
            minLevel > skills[school] && 'text-error',
          )}
        >
          Level {minLevel}
        </div>
      )}
      <div className="mt-4 flex justify-end gap-4 text-lg">
        <div className="mt-4 flex items-center gap-4 text-lg">
          <div className="flex items-center gap-1">
            <span>{Intl.NumberFormat().format(magickaCost)} Magicka</span>
          </div>
          <div className="flex items-center gap-1">
            <span>{Intl.NumberFormat().format(goldCost)} Gold</span>
          </div>
        </div>
      </div>
    </div>
  );
}

const MAX_SPELL_NAME_LENGTH = 64;

export default function SpellAltar({ sharedSpell }: { sharedSpell?: SpellData }) {
  const {
    addedEffects,
    spellName,
    actions: { resetSpell, loadSpell, setSpellName },
  } = useSpellStore();
  const { copyShareUrl } = useShareSpell();
  const hydrated = useHydrated();

  const isViewOnly = !!sharedSpell;

  const [isCharacterSkillsOpen, setIsCharacterSkillsOpen] = useState(false);
  const [isConfirmingReset, setIsConfirmingReset] = useState(false);
  const [expandedEffectId, setExpandedEffectId] = useState<string | null>(null);
  const [snackbarMessage, setSnackbarMessage] = useState<string | null>(null);

  const handleReset = (confirm: boolean) => {
    if (confirm) {
      resetSpell();
      setExpandedEffectId(null);
    }
    setIsConfirmingReset(false);
  };

  const handleShare = async () => {
    const success = await copyShareUrl();
    setSnackbarMessage(success ? 'Link copied to clipboard!' : 'Failed to copy link');
  };

  const handleCopyToMyAltar = () => {
    if (!sharedSpell) return;
    loadSpell({
      addedEffects: sharedSpell.effects,
      skills: sharedSpell.skills,
      luck: sharedSpell.luck,
      spellName: sharedSpell.name,
    });
    setSnackbarMessage('Spell copied to your altar!');
    window.location.href = '/spells';
  };

  return (
    <StyledEngineProvider injectFirst>
      <ThemeProvider theme={theme}>
        <CssBaseline />

        {/* Shared spell banner */}
        {isViewOnly && (
          <div className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-2 bg-yellow-900/80 px-4 py-2 text-sm text-yellow-200">
            <span>
              {sharedSpell?.name
                ? <>Viewing: <strong>{sharedSpell.name}</strong></>
                : 'Viewing a shared spell'}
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
                href="/spells"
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
              Oblivion Spell Altar
            </Typography>

            <Box sx={{ flex: 1 }} />

            {!isViewOnly && (
              <>
                {addedEffects.length > 0 && (
                  <>
                    <Button
                      size="small"
                      aria-label="Share Spell"
                      onClick={handleShare}
                      sx={{ minWidth: 0, px: { xs: '6px', sm: undefined } }}
                    >
                      <ShareIcon fontSize="small" />
                      <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' }, ml: 0.5 }}>Share</Box>
                    </Button>
                    <Button
                      size="small"
                      color="error"
                      aria-label="Reset Spell"
                      onClick={() => setIsConfirmingReset(true)}
                      sx={{ minWidth: 0, px: { xs: '6px', sm: undefined } }}
                    >
                      <RestartAltIcon fontSize="small" />
                      <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' }, ml: 0.5 }}>Reset</Box>
                    </Button>
                  </>
                )}
                <Button
                  variant="contained"
                  size="small"
                  aria-label="Adjust your skills"
                  onClick={() => setIsCharacterSkillsOpen((prev) => !prev)}
                  sx={{ minWidth: 0, px: { xs: '6px', sm: undefined } }}
                >
                  <BookIcon fontSize="small" />
                  <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' }, ml: 0.5 }}>Skills</Box>
                </Button>
              </>
            )}
          </Toolbar>
        </AppBar>

        <Box sx={{ display: 'flex', height: 'calc(100vh - 48px)', overflow: 'hidden' }}>
          {/* Main content area */}
          <div className="flex min-w-0 flex-1 flex-col bg-inherit transition-all duration-[225ms] ease-[cubic-bezier(0.4,0,0.2,1)] overflow-hidden">
            <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col overflow-hidden bg-inherit">
              <div className="flex w-full flex-1 flex-col gap-6 bg-inherit pt-4 px-4 overflow-hidden sm:flex-row sm:overflow-y-auto">
                {/* Spell effect selector (hidden in view-only mode) */}
                {!isViewOnly && (
                  <div className="flex flex-[0_0_55%] min-h-0 flex-shrink-0 flex-col overflow-y-auto sm:flex-none sm:sticky sm:top-0 sm:overflow-visible sm:max-h-full sm:max-w-80">
                    <SpellEffectSelector
                      onEffectAdded={(id) => setExpandedEffectId(id)}
                    />
                  </div>
                )}

                <div className={cn(
                  'mt-3 flex-1 min-h-0 overflow-y-auto bg-inherit lg:max-w-full',
                  isViewOnly && 'mx-auto max-w-4xl',
                )}>
                  {isViewOnly ? (
                    <>
                      {sharedSpell?.name && (
                        <h2 className="mb-4 text-2xl font-semibold text-gray-100">
                          {sharedSpell.name}
                        </h2>
                      )}
                      <ActiveSpellEffects
                        expandedEffectId={null}
                        onToggleExpand={() => {}}
                        viewOnlyEffects={sharedSpell.effects}
                        viewOnlySkills={sharedSpell.skills}
                        viewOnlyLuck={sharedSpell.luck}
                      />
                      <div className="mt-3">
                        <SharedSpellSummary sharedSpell={sharedSpell} />
                      </div>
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
                            placeholder="Unnamed Spell"
                            label="Spell Name"
                            value={spellName}
                            onChange={(e) => setSpellName(e.target.value.slice(0, MAX_SPELL_NAME_LENGTH))}
                            slotProps={{
                              input: {
                                endAdornment: (
                                  <InputAdornment position="end">
                                    <span className="text-xs text-gray-500">
                                      {spellName.length}/{MAX_SPELL_NAME_LENGTH}
                                    </span>
                                  </InputAdornment>
                                ),
                              },
                            }}
                          />
                        </div>
                        <ActiveSpellEffects
                          expandedEffectId={expandedEffectId}
                          onToggleExpand={(id) =>
                            setExpandedEffectId((prev) => (prev === id ? null : id))
                          }
                        />
                        <div className="mt-3">
                          {addedEffects.length > 0 && <ActiveSpellSummary />}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Skills drawer — persistent right drawer on xl+, Dialog on smaller screens */}
          {!isViewOnly && (
            <CharacterSkillsDrawer
              open={isCharacterSkillsOpen}
              onClose={() => setIsCharacterSkillsOpen(false)}
            />
          )}
        </Box>

        <SiteFooter className="mt-16" />

        {!isViewOnly && (
          <ConfirmDialog
            open={isConfirmingReset}
            description="This will delete all spell effects"
            handleClose={handleReset}
          />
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
