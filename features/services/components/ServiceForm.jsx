import React, { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import InputLabel from '@mui/material/InputLabel';
import FormControl from '@mui/material/FormControl';
import Select from '@mui/material/Select';
import { Button } from '../../../components/index.js';
import { limits } from '../../../config/appSettings.js';

const CATEGORIES = ['Tutoring', 'Programming', 'Design', 'Writing', 'Other'];

/**
 * Shared form for creating/updating services.
 */
export function ServiceForm({
  initialTitle = '',
  initialDescription = '',
  initialPriceEth = '',
  initialCategory = '',
  onSubmit,
  submitting = false,
  submitLabel = 'Save service',
}) {
  const [title, setTitle] = useState(initialTitle);
  const [description, setDescription] = useState(initialDescription);
  const [priceEth, setPriceEth] = useState(initialPriceEth);
  const [category, setCategory] = useState(initialCategory);
  const [error, setError] = useState('');

  useEffect(() => {
    setTitle(initialTitle);
    setDescription(initialDescription);
    setPriceEth(initialPriceEth);
    setCategory(initialCategory);
  }, [initialTitle, initialDescription, initialPriceEth, initialCategory]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('Title is required.');
      return;
    }
    if (!priceEth || Number(priceEth) <= 0) {
      setError('Price must be greater than 0.');
      return;
    }
    if (description.length > limits.descriptionMaxLength) {
      setError(`Description must be at most ${limits.descriptionMaxLength} characters.`);
      return;
    }

    await onSubmit?.({
      title: trimmedTitle,
      description: description.trim(),
      priceEth: String(priceEth),
      category: category || '',
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <TextField
          label="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          fullWidth
          inputProps={{ maxLength: limits.titleMaxLength }}
          helperText={`${title.length}/${limits.titleMaxLength}`}
        />

        <FormControl fullWidth size="small">
          <InputLabel id="service-category-select">Category</InputLabel>
          <Select
            labelId="service-category-select"
            label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <MenuItem value="">No category</MenuItem>
            {CATEGORIES.map((c) => (
              <MenuItem key={c} value={c}>
                {c}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <TextField
          label="Price (ETH)"
          type="number"
          value={priceEth}
          onChange={(e) => setPriceEth(e.target.value)}
          required
          inputProps={{ min: 0, step: '0.001' }}
          helperText="Price students pay per request (in ETH on this network)."
        />

        <TextField
          label="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          multiline
          rows={4}
          fullWidth
          inputProps={{ maxLength: limits.descriptionMaxLength }}
          helperText={`${description.length}/${limits.descriptionMaxLength}`}
        />

        {error && (
          <Box sx={{ color: 'error.main', typography: 'body2' }}>
            {error}
          </Box>
        )}

        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button type="submit" loading={submitting}>
            {submitLabel}
          </Button>
        </Box>
      </Box>
    </form>
  );
}

