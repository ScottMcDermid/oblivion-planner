'use client';

import React, { useState } from 'react';
import {
  AppBar,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  StyledEngineProvider,
  Tab,
  Tabs,
  Toolbar,
  Typography,
} from '@mui/material';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { GiFist, GiSpikedMace } from 'react-icons/gi';
import { TbArcheryArrow } from 'react-icons/tb';
import { LuSword } from 'react-icons/lu';
import { IoSettingsOutline } from 'react-icons/io5';
import RestartAltIcon from '@mui/icons-material/RestartAlt';

import theme from '@/apps/damage/theme';
import WeaponDamage from '@/apps/damage/components/WeaponDamage';
import HandToHandDamage from '@/apps/damage/components/HandToHandDamage';
import SettingsDrawer from '@/apps/damage/components/SettingsDrawer';
import { type WeaponType } from '@/apps/damage/utils/damageFormulas';

import NavMenuButton from '@/components/shell/NavMenuButton';
import SiteFooter from '@/components/shell/SiteFooter';

type ActiveTab = 'blade' | 'blunt' | 'bow' | 'h2h';

const TABS: { id: ActiveTab; label: string; Icon: React.ElementType }[] = [
  { id: 'blade', label: 'Blade',        Icon: LuSword },
  { id: 'blunt', label: 'Blunt',        Icon: GiSpikedMace },
  { id: 'bow',   label: 'Bow',          Icon: TbArcheryArrow },
  { id: 'h2h',   label: 'Hand to Hand', Icon: GiFist },
];

function tabToWeaponType(tab: ActiveTab): WeaponType {
  if (tab === 'blunt') return 'Blunt';
  if (tab === 'bow')   return 'Bow';
  return 'Blade';
}

function weaponTypeToTab(wt: WeaponType): ActiveTab {
  if (wt === 'Blunt') return 'blunt';
  if (wt === 'Bow')   return 'bow';
  return 'blade';
}

export default function DamageCalculator() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('blade');
  const [lastWeaponTab, setLastWeaponTab] = useState<Exclude<ActiveTab, 'h2h'>>('blade');

  // Shared character stats — same character across all attack types
  const [isSneaking, setIsSneaking] = useState(false);
  const [sneakSkill, setSneakSkill] = useState(25);
  const [strength, setStrength] = useState(50);
  const [luck, setLuck] = useState(50);
  const [currentFatigue, setCurrentFatigue] = useState(200);
  const [maxFatigue, setMaxFatigue] = useState(200);

  // Shared opponent stats — same opponent across all attack types
  const [combinedArmorRating, setCombinedArmorRating] = useState(0);
  const [normalWeaponResistance, setNormalWeaponResistance] = useState(0);

  // Settings
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isRemastered, setIsRemastered] = useState(false);
  const [difficulty, setDifficulty] = useState(0);
  const difficultyMultiplier = Math.pow(6, -difficulty / 100);

  // Reset
  const [isResetOpen, setIsResetOpen] = useState(false);
  const [resetKey, setResetKey] = useState(0);

  const handleReset = () => {
    // Reset all shared state to defaults
    setIsSneaking(false);
    setSneakSkill(25);
    setStrength(50);
    setLuck(50);
    setCurrentFatigue(200);
    setMaxFatigue(200);
    setCombinedArmorRating(0);
    setNormalWeaponResistance(0);
    setIsRemastered(false);
    setDifficulty(0);
    // Increment key to remount child components, resetting their local state
    setResetKey((k) => k + 1);
    setIsResetOpen(false);
  };

  const isWeapon = activeTab !== 'h2h';
  // Always derived from lastWeaponTab so weaponType never changes spuriously when H2H is active
  const weaponType = tabToWeaponType(lastWeaponTab);

  const handleTabChange = (tab: ActiveTab) => {
    setActiveTab(tab);
    if (tab !== 'h2h') setLastWeaponTab(tab);
  };

  const handleWeaponTypeChange = (wt: WeaponType) => {
    const tab = weaponTypeToTab(wt) as Exclude<ActiveTab, 'h2h'>;
    setActiveTab(tab);
    setLastWeaponTab(tab);
  };

  return (
    <StyledEngineProvider injectFirst>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <div className="flex min-h-screen flex-col">

        {/* ── Header ── */}
        <AppBar position="static" sx={{ backgroundColor: 'background.paper' }} elevation={1}>
          <Toolbar variant="dense" sx={{ gap: 1, overflow: 'hidden' }}>
            <NavMenuButton />

            <Typography
              variant="h6"
              noWrap
              sx={{ fontSize: '1rem', fontWeight: 'bold', color: 'secondary.main' }}
            >
              Oblivion Damage Calculator
            </Typography>

            <Box sx={{ flex: 1 }} />

            <Button
              size="small"
              color="error"
              onClick={() => setIsResetOpen(true)}
              aria-label="Reset calculator"
              sx={{ minWidth: 0, px: { xs: '6px', sm: undefined } }}
            >
              <RestartAltIcon fontSize="small" />
              <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' }, ml: 0.5 }}>Reset</Box>
            </Button>
            <Button
              variant="contained"
              size="small"
              onClick={() => setIsSettingsOpen(true)}
              aria-label="Open settings"
              sx={{ gap: 0.5, fontSize: '0.8rem' }}
            >
              <IoSettingsOutline className="text-base" />
              <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>Settings</Box>
            </Button>
          </Toolbar>
        </AppBar>

        {/* ── Tab bar ── */}
        <Box sx={{ borderBottom: 1, borderColor: 'divider', backgroundColor: 'background.paper' }}>
          <Tabs
            value={activeTab}
            onChange={(_, v: ActiveTab) => handleTabChange(v)}
            variant="scrollable"
            scrollButtons="auto"
            sx={{
              minHeight: 40,
              '& .MuiTab-root': { minHeight: 40, py: 0, fontSize: '0.8rem' },
            }}
          >
            {TABS.map(({ id, label, Icon }) => (
              <Tab
                key={id}
                value={id}
                label={
                  <span className="flex items-center gap-1.5">
                    <Icon className="text-base" />
                    {label}
                  </span>
                }
              />
            ))}
          </Tabs>
        </Box>

        {/* ── Main content ── */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
          {/* WeaponDamage stays mounted to preserve state; hidden when H2H is active */}
          <div style={{ display: isWeapon ? undefined : 'none' }}>
            <WeaponDamage
              key={resetKey}
              weaponType={weaponType}
              onWeaponTypeChange={handleWeaponTypeChange}
              isRemastered={isRemastered}
              difficultyMultiplier={difficultyMultiplier}
              isSneaking={isSneaking}
              onSneakingChange={setIsSneaking}
              sneakSkill={sneakSkill}
              onSneakSkillChange={setSneakSkill}
              strength={strength}
              onStrengthChange={setStrength}
              luck={luck}
              onLuckChange={setLuck}
              currentFatigue={currentFatigue}
              onCurrentFatigueChange={setCurrentFatigue}
              maxFatigue={maxFatigue}
              onMaxFatigueChange={setMaxFatigue}
              combinedArmorRating={combinedArmorRating}
              onCombinedArmorRatingChange={setCombinedArmorRating}
              normalWeaponResistance={normalWeaponResistance}
              onNormalWeaponResistanceChange={setNormalWeaponResistance}
            />
          </div>
          <div style={{ display: isWeapon ? 'none' : undefined }}>
            <HandToHandDamage
              key={resetKey}
              isRemastered={isRemastered}
              difficultyMultiplier={difficultyMultiplier}
              isSneaking={isSneaking}
              onSneakingChange={setIsSneaking}
              sneakSkill={sneakSkill}
              onSneakSkillChange={setSneakSkill}
              strength={strength}
              onStrengthChange={setStrength}
              luck={luck}
              onLuckChange={setLuck}
              currentFatigue={currentFatigue}
              onCurrentFatigueChange={setCurrentFatigue}
              maxFatigue={maxFatigue}
              onMaxFatigueChange={setMaxFatigue}
              combinedArmorRating={combinedArmorRating}
              onCombinedArmorRatingChange={setCombinedArmorRating}
              normalWeaponResistance={normalWeaponResistance}
              onNormalWeaponResistanceChange={setNormalWeaponResistance}
            />
          </div>
        </main>

        {/* ── Footer ── */}
        <SiteFooter>
          <p>
            Damage formulas sourced from{' '}
            <a
              href="https://en.uesp.net/wiki/Oblivion:The_Complete_Damage_Formula"
              className="underline hover:text-gray-200"
              target="_blank"
              rel="noopener noreferrer"
            >
              UESP Wiki — The Complete Damage Formula
            </a>
            .
          </p>
        </SiteFooter>
        </div>
        <SettingsDrawer
          open={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          isRemastered={isRemastered}
          onRemasteredChange={setIsRemastered}
          difficulty={difficulty}
          onDifficultyChange={setDifficulty}
        />

        <Dialog open={isResetOpen} onClose={() => setIsResetOpen(false)}>
          <DialogTitle>Reset all values?</DialogTitle>
          <DialogContent>
            <DialogContentText sx={{ fontSize: '0.875rem' }}>
              This will reset all sliders and settings to their defaults.
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setIsResetOpen(false)} size="small">
              Cancel
            </Button>
            <Button onClick={handleReset} size="small" color="error" variant="contained">
              Reset
            </Button>
          </DialogActions>
        </Dialog>
      </ThemeProvider>
    </StyledEngineProvider>
  );
}
