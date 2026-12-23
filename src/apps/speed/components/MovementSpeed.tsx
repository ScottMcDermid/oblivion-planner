'use client';

import React, { useState } from 'react';
import {
  Box,
  Divider,
  FormControlLabel,
  MenuItem,
  Select,
  Switch,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from '@mui/material';
import { MdDirectionsWalk, MdDirectionsRun, MdPool } from 'react-icons/md';
import { FaBolt } from 'react-icons/fa';
import { GiRun, GiBreastplate, GiLeatherArmor, GiHood, GiWeight, GiPerson } from 'react-icons/gi';
import { LuSword } from 'react-icons/lu';

import StatInput from '@/apps/speed/components/StatInput';
import ResultDisplay from '@/apps/speed/components/ResultDisplay';
import {
  calcMovementSpeed,
  heavyArmorPerkLabel,
  lightArmorPerkLabel,
  type MoveType,
} from '@/apps/speed/utils/speedFormulas';
import {
  races,
  genders,
  raceHeights,
  type Race,
  type Gender,
} from '@/apps/speed/utils/raceData';

// ── Section heading helper ────────────────────────────────────────────────────

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <Typography
      variant="overline"
      sx={{
        display: 'block',
        color: 'text.secondary',
        letterSpacing: '0.12em',
        lineHeight: 1,
        mb: 1.5,
        mt: 0.5,
      }}
    >
      {children}
    </Typography>
  );
}

// ── Move type config ──────────────────────────────────────────────────────────

const MOVE_TYPES: { id: MoveType; label: string; Icon: React.ElementType; tooltip: string }[] = [
  {
    id: 'walk',
    label: 'Walk',
    Icon: MdDirectionsWalk,
    tooltip: 'Walking speed (move type modifier ×1.0)',
  },
  {
    id: 'run',
    label: 'Run',
    Icon: MdDirectionsRun,
    tooltip: 'Running speed (move type modifier = 3 + Athletics / 100)',
  },
  {
    id: 'swimWalk',
    label: 'Swim',
    Icon: MdPool,
    tooltip: 'Swimming at walk pace (0.5 + 0.02 × Athletics / 100)',
  },
  {
    id: 'swimRun',
    label: 'Swim (fast)',
    Icon: MdPool,
    tooltip: 'Swimming at run pace (0.5 + 0.1 × Athletics / 100)',
  },
];

// ── Main component ────────────────────────────────────────────────────────────

export default function MovementSpeed() {
  // Move type
  const [moveType, setMoveType] = useState<MoveType>('run');

  // Race & gender
  const [race, setRace] = useState<Race>('Imperial');
  const [gender, setGender] = useState<Gender>('Male');

  // Character stats
  const [speed, setSpeed] = useState(50);
  const [athletics, setAthletics] = useState(25);
  const [sneaking, setSneaking] = useState(false);

  // Weapon state
  const [weaponEquipped, setWeaponEquipped] = useState(false);
  const [weaponDrawn, setWeaponDrawn] = useState(false);

  // Equipment weights
  const [heavyArmorWeight, setHeavyArmorWeight] = useState(0);
  const [heavyArmorSkill, setHeavyArmorSkill] = useState(0);
  const [lightArmorWeight, setLightArmorWeight] = useState(0);
  const [lightArmorSkill, setLightArmorSkill] = useState(0);
  const [otherWeight, setOtherWeight] = useState(0);

  // ── Compute ────────────────────────────────────────────────────────────────

  const height = raceHeights[race][gender];

  const result = calcMovementSpeed({
    speed,
    athletics,
    sneaking,
    height,
    weaponEquipped,
    weaponDrawn,
    heavyArmorWeight,
    heavyArmorSkill,
    lightArmorWeight,
    lightArmorSkill,
    otherWeight,
    moveType,
  });

  // ── Warnings ───────────────────────────────────────────────────────────────

  const rawWornWeight =
    result.effectiveHeavyArmorWeight + result.effectiveLightArmorWeight + otherWeight;
  const weightWarning =
    rawWornWeight > 150
      ? `Effective worn weight (${rawWornWeight.toFixed(1)}) exceeds the cap of 150. Extra weight has no further effect.`
      : undefined;

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col gap-6">

      {/* ── Move type toggle — full width, spans both columns ── */}
      <Box>
        <SectionHeading>Movement Type</SectionHeading>
        <ToggleButtonGroup
          value={moveType}
          exclusive
          onChange={(_, v: MoveType | null) => { if (v) setMoveType(v); }}
          fullWidth
          size="small"
          sx={{ '& .MuiToggleButton-root': { fontSize: '0.8rem', py: 0.75, gap: 0.75 } }}
        >
          {MOVE_TYPES.map(({ id, label, Icon, tooltip }) => (
            <Tooltip key={id} title={tooltip} placement="top">
              <ToggleButton value={id}>
                <Icon className="text-base" />
                {label}
              </ToggleButton>
            </Tooltip>
          ))}
        </ToggleButtonGroup>
      </Box>

      <Divider />

      {/* ── Two-column layout: inputs left, result right ── */}
      <div className="flex flex-col gap-0 lg:flex-row lg:gap-8">

        {/* ── Left column: all inputs ── */}
        <div className="min-w-0 flex-1 space-y-6">

          {/* Character stats */}
          <Box>
            <SectionHeading><GiPerson className="mr-1 inline" />Character</SectionHeading>
            <div className="flex flex-col gap-4">

              {/* Race + Gender row */}
              <div className="flex gap-3">
                {/* Race dropdown */}
                <Box sx={{ flex: 1 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 0.5 }}>
                    Race
                  </Typography>
                  <Select
                    value={race}
                    onChange={(e) => setRace(e.target.value as Race)}
                    size="small"
                    fullWidth
                    sx={{ fontSize: '0.8rem' }}
                  >
                    {races.map((r) => (
                      <MenuItem key={r} value={r} sx={{ fontSize: '0.8rem' }}>
                        {r}
                      </MenuItem>
                    ))}
                  </Select>
                </Box>

                {/* Gender toggle */}
                <Box sx={{ flex: 1 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 0.5 }}>
                    Gender
                  </Typography>
                  <ToggleButtonGroup
                    exclusive
                    value={gender}
                    onChange={(_, v: Gender | null) => { if (v) setGender(v); }}
                    size="small"
                    fullWidth
                    sx={{ '& .MuiToggleButton-root': { fontSize: '0.75rem', py: 0.5 } }}
                  >
                    {genders.map((g) => (
                      <ToggleButton key={g} value={g} sx={{ flex: 1 }}>
                        {g}
                      </ToggleButton>
                    ))}
                  </ToggleButtonGroup>
                  <Tooltip
                    title="Race height (Body Data in the Construction Set) multiplies final movement speed directly."
                    placement="bottom"
                  >
                    <Typography
                      variant="caption"
                      sx={{ color: 'secondary.main', display: 'block', textAlign: 'right', mt: 0.5, cursor: 'default' }}
                    >
                      Height: {height.toFixed(2)}×
                    </Typography>
                  </Tooltip>
                </Box>
              </div>

              <StatInput
                label={<><FaBolt className="mr-1 inline opacity-60" />Speed</>}
                value={speed}
                min={1}
                max={99999}
                sliderMax={100}
                onChange={setSpeed}
                tooltip="Your Speed attribute. Base range is 1–100; can exceed 100 with fortify effects (up to 99999)."
              />
              <StatInput
                label={<><GiRun className="mr-1 inline opacity-60" />Athletics</>}
                value={athletics}
                min={0}
                max={99999}
                sliderMax={100}
                onChange={setAthletics}
                tooltip="Your Athletics skill. Base range is 0–100; can exceed 100 with fortify effects (up to 99999). Only affects run and swim speeds."
              />
              <div className="flex items-center gap-3 pl-1">
                <FormControlLabel
                  control={
                    <Switch
                      checked={sneaking}
                      onChange={(e) => setSneaking(e.target.checked)}
                      size="small"
                      color="secondary"
                    />
                  }
                  label={
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      <GiHood className="mr-1 inline opacity-60" />
                      Sneaking
                      <Typography component="span" variant="body2" sx={{ color: 'text.disabled', ml: 1 }}>
                        (×0.6 speed)
                      </Typography>
                    </Typography>
                  }
                />
              </div>
            </div>
          </Box>

          <Divider />

          {/* Weapon state */}
          <Box>
            <SectionHeading><LuSword className="mr-1 inline" />Weapon State</SectionHeading>
            <div className="flex flex-col gap-2 pl-1">
              <FormControlLabel
                control={
                  <Switch
                    checked={weaponEquipped}
                    onChange={(e) => {
                      setWeaponEquipped(e.target.checked);
                      if (!e.target.checked) setWeaponDrawn(false);
                    }}
                    size="small"
                    color="secondary"
                  />
                }
                label={
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    Weapon equipped
                    <Typography component="span" variant="body2" sx={{ color: 'text.disabled', ml: 1 }}>
                      (encumbrance effect: {weaponEquipped ? '0.4' : '0.3'})
                    </Typography>
                  </Typography>
                }
              />
              <Tooltip
                title={!weaponEquipped ? 'Only applies when a weapon is equipped' : ''}
                placement="right"
              >
                <span>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={weaponDrawn}
                        onChange={(e) => setWeaponDrawn(e.target.checked)}
                        size="small"
                        color="secondary"
                        disabled={!weaponEquipped}
                      />
                    }
                    label={
                      <Typography
                        variant="body2"
                        sx={{ color: weaponEquipped ? 'text.secondary' : 'text.disabled' }}
                      >
                        Weapon drawn
                        <Typography component="span" variant="body2" sx={{ color: 'text.disabled', ml: 1 }}>
                          {weaponEquipped && !weaponDrawn ? '(sheathed +10% bonus)' : ''}
                        </Typography>
                      </Typography>
                    }
                  />
                </span>
              </Tooltip>
            </div>
          </Box>

          <Divider />

          {/* Equipment weight */}
          <Box>
            <SectionHeading><GiWeight className="mr-1 inline" />Equipment Weight</SectionHeading>
            <div className="flex flex-col gap-5">

              {/* Heavy armor */}
              <div className="flex flex-col gap-3">
                <Typography variant="body2" sx={{ color: 'text.disabled', pl: 0.5 }}>
                  <GiBreastplate className="mr-1 inline" />Heavy Armor
                </Typography>
                <StatInput
                  label={<><GiWeight className="mr-1 inline opacity-60" />Weight</>}
                  value={heavyArmorWeight}
                  min={0}
                  max={150}
                  onChange={setHeavyArmorWeight}
                  tooltip="Total weight of equipped heavy armor pieces."
                  showSlider={false}
                />
                <StatInput
                  label={<><GiBreastplate className="mr-1 inline opacity-60" />Skill</>}
                  value={heavyArmorSkill}
                  min={0}
                  max={100}
                  onChange={setHeavyArmorSkill}
                  tooltip="Heavy Armor skill determines encumbrance perk. Expert (75+): half weight counts. Master (100): no weight counts."
                />
                <Typography variant="caption" sx={{ color: 'secondary.main', pl: '9.75rem' }}>
                  {heavyArmorPerkLabel(heavyArmorSkill)}
                </Typography>
              </div>

              {/* Light armor */}
              <div className="flex flex-col gap-3">
                <Typography variant="body2" sx={{ color: 'text.disabled', pl: 0.5 }}>
                  <GiLeatherArmor className="mr-1 inline" />Light Armor
                </Typography>
                <StatInput
                  label={<><GiWeight className="mr-1 inline opacity-60" />Weight</>}
                  value={lightArmorWeight}
                  min={0}
                  max={150}
                  onChange={setLightArmorWeight}
                  tooltip="Total weight of equipped light armor pieces."
                  showSlider={false}
                />
                <StatInput
                  label={<><GiLeatherArmor className="mr-1 inline opacity-60" />Skill</>}
                  value={lightArmorSkill}
                  min={0}
                  max={100}
                  onChange={setLightArmorSkill}
                  tooltip="Light Armor skill determines encumbrance perk. Expert (75+): no weight counts."
                />
                <Typography variant="caption" sx={{ color: 'secondary.main', pl: '9.75rem' }}>
                  {lightArmorPerkLabel(lightArmorSkill)}
                </Typography>
              </div>

              {/* Other weight */}
              <div className="flex flex-col gap-3">
                <Typography variant="body2" sx={{ color: 'text.disabled', pl: 0.5 }}>
                  <GiWeight className="mr-1 inline" />Other (weapons, jewelry, etc.)
                </Typography>
                <StatInput
                  label={<><GiWeight className="mr-1 inline opacity-60" />Weight</>}
                  value={otherWeight}
                  min={0}
                  max={150}
                  onChange={setOtherWeight}
                  tooltip="Weight of equipped weapons (excluding arrows), shields, and jewelry."
                  showSlider={false}
                />
              </div>

            </div>
          </Box>

        </div>

        {/* ── Right column: sticky result panel ── */}
        <div className="mt-6 w-full lg:mt-0 lg:w-80 lg:shrink-0">
          <div className="sticky top-4">
            <ResultDisplay
              primaryLabel="Movement Speed"
              primaryValue={result.finalSpeed}
              breakdown={result.breakdown}
              warning={weightWarning}
            />
          </div>
        </div>

      </div>
    </div>
  );
}
