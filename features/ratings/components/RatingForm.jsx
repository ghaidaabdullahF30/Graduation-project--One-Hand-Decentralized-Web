import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import MuiRating from '@mui/material/Rating';
import { Button as AppButton } from '../../../components/index.js';
import { limits } from '../../../config/appSettings.js';

/**
 * Form to submit a rating (1–5 stars) and optional comment.
 * Used in a modal after request completion.
 */
export function RatingForm({ onSubmit, submitting, onCancel }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [error, setError] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(null);
    if (rating < 1 || rating > 5) {
      setError('Please select a rating (1–5 stars).');
      return;
    }
    if (comment.length > limits.commentMaxLength) {
      setError(`Comment must be ${limits.commentMaxLength} characters or less.`);
      return;
    }
    onSubmit(Number(rating), comment.trim());
  };

  return (
    <form onSubmit={handleSubmit}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Box>
          <Typography variant="subtitle2" color="text.secondary" gutterBottom>
            Your rating (required)
          </Typography>
          <MuiRating
            name="rating"
            value={rating}
            onChange={(_, value) => setRating(value ?? 0)}
            size="large"
            max={limits.ratingMax}
            min={limits.ratingMin}
          />
        </Box>
        <TextField
          label="Comment (optional)"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          multiline
          rows={3}
          fullWidth
          size="small"
          placeholder="How was the service?"
          inputProps={{ maxLength: limits.commentMaxLength }}
          helperText={`${comment.length} / ${limits.commentMaxLength}`}
        />
        {error && (
          <Typography variant="body2" color="error">
            {error}
          </Typography>
        )}
        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
          {onCancel && (
            <AppButton type="button" variant="outlined" onClick={onCancel} disabled={submitting}>
              Cancel
            </AppButton>
          )}
          <AppButton type="submit" loading={submitting} disabled={rating < 1}>
            Submit rating
          </AppButton>
        </Box>
      </Box>
    </form>
  );
}
