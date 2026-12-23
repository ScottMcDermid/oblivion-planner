import React from 'react';
import { Box, Chip, Stack, Typography } from '@mui/material';
import {
  DungeonInhabitant,
  LocationDLC,
  LocationStatus,
  LocationType,
  dungeonInhabitantColors,
  dungeonInhabitants,
  locationDLCColors,
  locationDLCLabels,
  locationDLCs,
  locationStatuses,
  locationTypes,
} from '@/apps/wayshrine/utils/locationTypes';
import { locationTypeIcons } from '@/apps/wayshrine/utils/locationIcons';

const statusColors: Record<LocationStatus, string> = {
  undiscovered: '#9e9e9e',
  discovered: '#3b82f6',
  cleared: '#22c55e',
};

const statusLabels: Record<LocationStatus, string> = {
  undiscovered: 'Undiscovered',
  discovered: 'Discovered',
  cleared: 'Cleared',
};

export default function LocationFilters({
  activeFilters,
  onToggleFilter,
  activeStatusFilters,
  onToggleStatusFilter,
  activeDLCFilters,
  onToggleDLCFilter,
  activeInhabitantFilters,
  onToggleInhabitantFilter,
}: {
  activeFilters: Set<LocationType>;
  onToggleFilter: (type: LocationType) => void;
  activeStatusFilters: Set<LocationStatus>;
  onToggleStatusFilter: (status: LocationStatus) => void;
  activeDLCFilters: Set<LocationDLC>;
  onToggleDLCFilter: (dlc: LocationDLC) => void;
  activeInhabitantFilters: Set<DungeonInhabitant>;
  onToggleInhabitantFilter: (inhabitant: DungeonInhabitant) => void;
}) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      <Box>
        <Typography
          variant="caption"
          sx={{ color: 'text.secondary', fontWeight: 'bold', textTransform: 'uppercase', mb: 0.5, display: 'block' }}
        >
          Status
        </Typography>
        <Stack direction="row" spacing={0.5} sx={{ flexWrap: 'wrap', gap: 0.5 }}>
          {locationStatuses.map((status) => {
            const active = activeStatusFilters.has(status);
            const color = statusColors[status];
            return (
              <Chip
                key={status}
                label={statusLabels[status]}
                size="small"
                variant={active ? 'filled' : 'outlined'}
                onClick={() => onToggleStatusFilter(status)}
                sx={{
                  borderColor: active ? color : 'divider',
                  color: active ? '#fff' : 'text.primary',
                  backgroundColor: active ? color : 'transparent',
                  '&:hover': {
                    backgroundColor: active ? color : 'action.hover',
                  },
                  fontSize: '0.7rem',
                }}
              />
            );
          })}
        </Stack>
      </Box>

      <Box>
        <Typography
          variant="caption"
          sx={{ color: 'text.secondary', fontWeight: 'bold', textTransform: 'uppercase', mb: 0.5, display: 'block' }}
        >
          Type
        </Typography>
        <Stack direction="row" spacing={0.5} sx={{ flexWrap: 'wrap', gap: 0.5 }}>
          {locationTypes.map((type) => (
            <Chip
              key={type}
              icon={React.createElement(locationTypeIcons[type], { size: 14 })}
              label={type}
              size="small"
              variant={activeFilters.has(type) ? 'filled' : 'outlined'}
              onClick={() => onToggleFilter(type)}
              sx={{
                borderColor: activeFilters.has(type) ? 'secondary.main' : 'divider',
                color: activeFilters.has(type) ? '#1e1e1e' : 'text.primary',
                backgroundColor: activeFilters.has(type) ? 'secondary.main' : 'transparent',
                '&:hover': {
                  backgroundColor: activeFilters.has(type) ? 'secondary.dark' : 'action.hover',
                },
                fontSize: '0.7rem',
                '& .MuiChip-icon': {
                  color: activeFilters.has(type) ? '#1e1e1e' : 'text.secondary',
                  ml: 0.5,
                },
              }}
            />
          ))}
        </Stack>
      </Box>

      <Box>
        <Typography
          variant="caption"
          sx={{ color: 'text.secondary', fontWeight: 'bold', textTransform: 'uppercase', mb: 0.5, display: 'block' }}
        >
          DLC
        </Typography>
        <Stack direction="row" spacing={0.5} sx={{ flexWrap: 'wrap', gap: 0.5 }}>
          {locationDLCs.map((dlc) => {
            const active = activeDLCFilters.has(dlc);
            const color = locationDLCColors[dlc];
            return (
              <Chip
                key={dlc}
                label={locationDLCLabels[dlc]}
                size="small"
                variant={active ? 'filled' : 'outlined'}
                onClick={() => onToggleDLCFilter(dlc)}
                sx={{
                  borderColor: active ? color : 'divider',
                  color: active ? '#fff' : 'text.primary',
                  backgroundColor: active ? color : 'transparent',
                  '&:hover': {
                    backgroundColor: active ? color : 'action.hover',
                  },
                  fontSize: '0.7rem',
                }}
              />
            );
          })}
        </Stack>
      </Box>

      <Box>
        <Typography
          variant="caption"
          sx={{ color: 'text.secondary', fontWeight: 'bold', textTransform: 'uppercase', mb: 0.5, display: 'block' }}
        >
          Inhabitants
        </Typography>
        <Stack direction="row" spacing={0.5} sx={{ flexWrap: 'wrap', gap: 0.5 }}>
          {dungeonInhabitants.map((inhabitant) => {
            const active = activeInhabitantFilters.has(inhabitant);
            const color = dungeonInhabitantColors[inhabitant];
            return (
              <Chip
                key={inhabitant}
                label={inhabitant}
                size="small"
                variant={active ? 'filled' : 'outlined'}
                onClick={() => onToggleInhabitantFilter(inhabitant)}
                sx={{
                  borderColor: active ? color : 'divider',
                  color: active ? '#fff' : 'text.primary',
                  backgroundColor: active ? color : 'transparent',
                  '&:hover': {
                    backgroundColor: active ? color : 'action.hover',
                  },
                  fontSize: '0.7rem',
                }}
              />
            );
          })}
        </Stack>
      </Box>
    </Box>
  );
}
