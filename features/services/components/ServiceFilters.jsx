import React from 'react';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import InputLabel from '@mui/material/InputLabel';
import FormControl from '@mui/material/FormControl';
import Select from '@mui/material/Select';

const CATEGORIES = [
  '',
  'Tutoring',
  'Programming',
  'Design',
  'Writing',
  'Other',
];

/**
 * Filters bar for services listing.
 * Stateless: controlled via props.
 */
export function ServiceFilters({ search, category, onChange }) {
  const handleFieldChange = (field) => (event) => {
    const value = event.target.value;
    onChange?.({ search, category, [field]: value });
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 2,
        alignItems: 'center',
      }}
    >
      <TextField
        label="Search services"
        value={search}
        onChange={handleFieldChange('search')}
        size="small"
        sx={{ flexGrow: 1, minWidth: 200 }}
        placeholder="Search by title or description"
      />

      <FormControl size="small" sx={{ minWidth: 160 }}>
        <InputLabel id="service-category-label">Category</InputLabel>
        <Select
          labelId="service-category-label"
          label="Category"
          value={category}
          onChange={handleFieldChange('category')}
        >
          {CATEGORIES.map((c) => (
            <MenuItem key={c || 'all'} value={c}>
              {c || 'All categories'}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Box>
  );
}

