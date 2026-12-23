'use client';

import React, { useEffect, useState } from 'react';
import Divider from '@mui/material/Divider';
import {
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  IconButton,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import {
  abilities,
  vampiricStages,
  type VampiricStage,
  type AbilityName,
  abilityNameByVampiricStage,
  abilityModifierByVampiricStage,
  getVampiricStageFromAbilities,
} from '@/apps/planner/utils/abilityUtils';

import type { Skill, SkillsSet } from '@/apps/planner/utils/skillUtils';

import { useCharacterStore } from '@/apps/planner/data/characterStore';

import attributes, { skillsByAttribute } from '@/apps/planner/utils/attributeUtils';
import { diffSkillSet, getSkillsSetTemplate, sumSkillSet } from '@/apps/planner/utils/skillUtils';
import SkillSelector from '@/apps/planner/components/SkillSelector';
import SkillFineTuner from '@/apps/planner/components/SkillFineTuner';
import ToggleButtons from '@/apps/planner/components/ToggleButtons';
import ConfirmDialog from './ConfirmDialog';

export default function AbilitiesDialog(props: { open: boolean; handleClose: () => void }) {
  const {
    activeAbilities,
    abilityModifiers,
    actions: { setCharacterData },
  } = useCharacterStore();

  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null);
  const [vampiricStage, setVampiricStage] = useState<VampiricStage | null>(
    getVampiricStageFromAbilities(activeAbilities),
  );

  const [isConfirmingReset, setIsConfirmingReset] = useState<boolean>(false);

  function handleToggleActiveAbility(name: AbilityName) {
    const isEnabling = !activeAbilities.includes(name);
    const newActiveAbilities = isEnabling
      ? [...activeAbilities, name]
      : activeAbilities.filter((abilityName) => abilityName !== name);

    const newAbilityModifiers: SkillsSet = isEnabling
      ? sumSkillSet(abilityModifiers, abilities[name])
      : diffSkillSet(abilityModifiers, abilities[name]);

    setCharacterData({
      activeAbilities: newActiveAbilities,
      abilityModifiers: newAbilityModifiers,
    });
  }

  const resetAbilities = (confirm: boolean) => {
    if (confirm) {
      setCharacterData({ abilityModifiers: getSkillsSetTemplate(), activeAbilities: [] });
      setVampiricStage(null);
    }
    setIsConfirmingReset(false);
  };

  const handleSkillSelected = (skill: Skill) => {
    setSelectedSkill(skill);
  };

  const handleSkillUnselected = (skill: Skill) => {
    setSelectedSkill(skill);
  };

  const handleSkillIncremented = (skill: Skill) => {
    setCharacterData({
      abilityModifiers: {
        ...abilityModifiers,
        [skill]: abilityModifiers[skill] + 1,
      },
    });
    setSelectedSkill(skill);
  };

  const handleSkillDecremented = (skill: Skill) => {
    setCharacterData({
      abilityModifiers: {
        ...abilityModifiers,
        [skill]: abilityModifiers[skill] - 1,
      },
    });
  };

  useEffect(() => {
    if (!props.open) return;
    const newActiveAbilities = activeAbilities.filter(
      (ability) => !ability.startsWith('Vampirism'),
    );
    const removedAbility = activeAbilities.find(
      (ability) => !newActiveAbilities.includes(ability),
    ) as AbilityName | undefined;
    let newAbilityModifiers = removedAbility
      ? diffSkillSet(abilityModifiers, abilities[removedAbility])
      : abilityModifiers;

    if (vampiricStage) {
      newActiveAbilities.push(abilityNameByVampiricStage[vampiricStage]);
      newAbilityModifiers = sumSkillSet(
        newAbilityModifiers,
        abilityModifierByVampiricStage[vampiricStage],
      );
    }

    setCharacterData({
      activeAbilities: newActiveAbilities,
      abilityModifiers: newAbilityModifiers,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vampiricStage, props.open]);

  useEffect(() => {
    if (!props.open) return;
    const vampiricStage = getVampiricStageFromAbilities(activeAbilities);
    setVampiricStage(vampiricStage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.open]);

  return (
    <Dialog
      onClose={() => props.handleClose()}
      open={props.open}
      maxWidth="lg"
      keepMounted={false}
      TransitionProps={{
        onExited: () => props.handleClose,
      }}
    >
      <IconButton
        aria-label="close"
        onClick={props.handleClose}
        sx={{
          position: 'absolute',
          right: 8,
          top: 8,
        }}
      >
        <CloseIcon />
      </IconButton>
      <DialogContent className="p-3">
        <div className="my-2 text-3xl">Abilities</div>
        <div className="my-4">Modify skills without altering level progress.</div>

        <div className="grid w-full max-w-8xl grid-cols-4 place-items-center overflow-x-hidden sm:grid-cols-7 lg:grid-cols-[1fr_1fr_1fr_1fr_1fr_1fr_1fr]">
          {attributes.map(
            (attribute) =>
              skillsByAttribute[attribute].length > 0 && (
                <div key={attribute}>
                  {skillsByAttribute[attribute].map((skill) => (
                    <Box key={skill} className="w-full lg:w-[6.5rem]">
                      <SkillSelector
                        skill={skill}
                        color={
                          abilityModifiers[skill] > 0
                            ? 'secondary'
                            : abilityModifiers[skill] < 0
                              ? 'error'
                              : ''
                        }
                        base={0}
                        value={abilityModifiers[skill]}
                        selectHandler={() => handleSkillSelected(skill)}
                        unselectHandler={() => handleSkillUnselected(skill)}
                        incrementHandler={() => handleSkillIncremented(skill)}
                        decrementHandler={() => handleSkillDecremented(skill)}
                      />
                    </Box>
                  ))}
                </div>
              ),
          )}
        </div>

        {selectedSkill && (
          <div className="mt-2 flex justify-center lg:hidden">
            <SkillFineTuner
              className=""
              skill={selectedSkill}
              value={abilityModifiers[selectedSkill]}
              onIncrement={() => {
                setCharacterData({
                  abilityModifiers: {
                    ...abilityModifiers,
                    [selectedSkill]: abilityModifiers[selectedSkill] + 1,
                  },
                });
              }}
              onDecrement={() => {
                setCharacterData({
                  abilityModifiers: {
                    ...abilityModifiers,
                    [selectedSkill]: abilityModifiers[selectedSkill] - 1,
                  },
                });
              }}
            />
          </div>
        )}

        <Divider className="my-4" />
        <div className="mt-6 text-lg">Abilities</div>
        <div className="align-center my-4 grid grid-cols-[2rem_10rem] items-center">
          {Object.keys(abilities)
            .filter((name) => !name.startsWith('Vampirism'))
            .map((name) => (
              <React.Fragment key={name}>
                <Checkbox
                  checked={activeAbilities.includes(name as AbilityName)}
                  onChange={() => {
                    handleToggleActiveAbility(name as AbilityName);
                  }}
                  sx={{
                    color: 'var(--primary)',
                    '&.Mui-checked': {
                      color: 'var(--primary)',
                    },
                  }}
                />
                <div className="flex justify-start">{name}</div>
              </React.Fragment>
            ))}
        </div>

        <div className="mt-6 text-lg">Vampirism</div>
        <ToggleButtons
          name="Vampirism"
          value={vampiricStage}
          options={vampiricStages}
          onChangeHandler={(stage) =>
            stage ? setVampiricStage(stage as VampiricStage) : setVampiricStage(null)
          }
        />
      </DialogContent>
      <DialogActions className="space-between flex">
        <Button
          color="error"
          aria-label="Reset Abilities"
          onClick={() => {
            setIsConfirmingReset(true);
          }}
        >
          Reset
        </Button>
        <Button onClick={props.handleClose}>DONE</Button>
      </DialogActions>
      <ConfirmDialog
        open={isConfirmingReset}
        description="This will reset all abilities"
        handleClose={resetAbilities}
      />
    </Dialog>
  );
}
