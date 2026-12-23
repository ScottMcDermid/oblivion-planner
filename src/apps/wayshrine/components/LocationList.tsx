import React, { useMemo } from 'react';
import {
  Badge,
  Box,
  IconButton,
  InputAdornment,
  ListItemButton,
  ListItemText,
  TextField,
  Typography,
} from '@mui/material';
import {
  FilterList,
  Search,
  Visibility,
  CheckCircle,
} from '@mui/icons-material';
import { List as VirtualList, ListImperativeAPI, RowComponentProps } from 'react-window';
import { LocationDefinition, LocationStatus, locationDLCColors } from '@/apps/wayshrine/utils/locationTypes';
import { locationTypeIcons } from '@/apps/wayshrine/utils/locationIcons';
import { locationHasInfo } from '@/apps/wayshrine/data/locations';

const statusIcon: Partial<Record<LocationStatus, React.ReactNode>> = {
  discovered: <Visibility sx={{ fontSize: 14, color: '#3b82f6' }} />,
  cleared: <CheckCircle sx={{ fontSize: 14, color: '#22c55e' }} />,
};

const ROW_HEIGHT = 52;

type RowSharedProps = {
  items: LocationDefinition[];
  locations: Record<string, LocationStatus>;
  selectedId: string | null;
  onSelect: (location: LocationDefinition) => void;
};

function LocationListRow({
  index,
  style,
  items,
  locations,
  selectedId,
  onSelect,
}: RowComponentProps<RowSharedProps>): React.ReactElement | null {
  const loc = items[index];
  const status = locations[loc.id] || 'undiscovered';
  const isSelected = selectedId === loc.id;
  const hasInfo = locationHasInfo[loc.id];

  return (
    <div style={style}>
      <ListItemButton
        selected={isSelected}
        onClick={() => onSelect(loc)}
        sx={{
          height: ROW_HEIGHT,
          py: 0.5,
          px: 1.5,
          borderLeft: isSelected ? '3px solid' : '3px solid transparent',
          borderLeftColor: isSelected ? 'secondary.main' : 'transparent',
          '&.Mui-selected': {
            backgroundColor: 'action.selected',
          },
        }}
      >
        <Box sx={{ mr: 1, display: 'flex', alignItems: 'center', width: 14 }}>
          {statusIcon[status] ?? null}
        </Box>
        <ListItemText
          primary={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Typography
                variant="body2"
                sx={{
                  fontSize: '0.8rem',
                  color: status === 'undiscovered' ? 'text.secondary' : 'text.primary',
                }}
              >
                {loc.name}
              </Typography>
              {loc.dlc && (
                <Typography
                  component="span"
                  sx={{
                    fontSize: '0.55rem',
                    fontWeight: 'bold',
                    color: locationDLCColors[loc.dlc],
                    lineHeight: 1,
                  }}
                >
                  {loc.dlc}
                </Typography>
              )}
              {loc.notes && (
                <Typography sx={{ fontSize: '0.65rem', color: '#fbbf24' }}>!</Typography>
              )}
            </Box>
          }
          secondary={
            <Typography
              component="span"
              variant="caption"
              sx={{ fontSize: '0.65rem', color: 'text.secondary', display: 'flex', alignItems: 'center', gap: 0.5 }}
            >
              {React.createElement(locationTypeIcons[loc.type], { size: 12 })}
              {loc.type}
              {hasInfo ? ' \u00B7 Has info' : ''}
            </Typography>
          }
        />
      </ListItemButton>
    </div>
  );
}

export default function LocationList({
  displayedLocations,
  locations,
  selectedId,
  onSelect,
  onToggleFilter,
  hasActiveFilters,
  inputValue,
  onInputChange,
  searchInputRef,
  onSearchFocus,
  onSearchBlur,
  listRef,
}: {
  displayedLocations: LocationDefinition[];
  locations: Record<string, LocationStatus>;
  selectedId: string | null;
  onSelect: (location: LocationDefinition) => void;
  onToggleFilter: () => void;
  hasActiveFilters: boolean;
  inputValue: string;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  searchInputRef: React.RefObject<HTMLInputElement>;
  onSearchFocus: () => void;
  onSearchBlur: () => void;
  listRef: React.RefObject<ListImperativeAPI>;
}) {
  const rowProps = useMemo<RowSharedProps>(
    () => ({ items: displayedLocations, locations, selectedId, onSelect }),
    [displayedLocations, locations, selectedId, onSelect],
  );

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Box sx={{ p: 1.5, pb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
        <TextField
          fullWidth
          size="small"
          placeholder="Search locations..."
          value={inputValue}
          onChange={onInputChange}
          onFocus={onSearchFocus}
          onBlur={onSearchBlur}
          inputRef={searchInputRef}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search sx={{ fontSize: 18, color: 'text.secondary' }} />
              </InputAdornment>
            ),
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              fontSize: '0.85rem',
            },
          }}
        />
        <IconButton
          size="small"
          onClick={onToggleFilter}
          sx={{ color: 'text.secondary' }}
        >
          <Badge variant="dot" color="secondary" invisible={!hasActiveFilters}>
            <FilterList fontSize="small" />
          </Badge>
        </IconButton>
      </Box>

      <Box sx={{ flex: 1, minHeight: 0 }}>
        {displayedLocations.length === 0 ? (
          <Box sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              No locations found
            </Typography>
          </Box>
        ) : (
          <VirtualList
            style={{ height: '100%', width: '100%' }}
            rowCount={displayedLocations.length}
            rowHeight={ROW_HEIGHT}
            rowProps={rowProps}
            rowComponent={LocationListRow}
            overscanCount={5}
            listRef={listRef}
          />
        )}
      </Box>
    </Box>
  );
}
