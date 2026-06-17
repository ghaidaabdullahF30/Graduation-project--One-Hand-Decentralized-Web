import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import MuiRating from '@mui/material/Rating';
import { useServiceRatings } from '../hooks/useServiceRatings.js';
import { limits } from '../../../config/appSettings.js';
import { formatAddress } from '../../../utils/formatAddress.js';

/**
 * Display average rating and list of reviews for a service.
 */
export function RatingDisplay({ serviceId, compact = false }) {
  const { ratings, average, count, loading, error } = useServiceRatings(serviceId);

  if (serviceId == null || serviceId === 0) return null;
  if (loading && !compact) {
    return <Typography variant="body2" color="text.secondary">Loading ratings…</Typography>;
  }
  if (error) {
    return <Typography variant="body2" color="error">{error}</Typography>;
  }
  if (count === 0) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <MuiRating value={0} readOnly size="small" max={limits.ratingMax} />
        <Typography variant="body2" color="text.secondary">
          No ratings yet
        </Typography>
      </Box>
    );
  }

  const rounded = Math.round(average * 10) / 10;

  if (compact) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <MuiRating value={average} readOnly precision={0.1} size="small" max={limits.ratingMax} />
        <Typography variant="body2" color="text.secondary">
          {rounded} ({count})
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <MuiRating value={average} readOnly precision={0.1} size="small" max={limits.ratingMax} />
        <Typography variant="body2" fontWeight={600}>
          {rounded}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          ({count} {count === 1 ? 'review' : 'reviews'})
        </Typography>
      </Box>
      {ratings.length > 0 && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          {ratings.map((r) => (
            <Box
              key={r.ratingId}
              sx={{
                py: 1,
                px: 1.5,
                borderRadius: 1,
                bgcolor: 'grey.50',
                border: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                <MuiRating value={r.rating} readOnly size="small" max={limits.ratingMax} />
                <Typography variant="caption" color="text.secondary">
                  {r.raterAddress ? formatAddress(r.raterAddress) : 'Anonymous'}
                </Typography>
              </Box>
              {r.comment && (
                <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                  {r.comment}
                </Typography>
              )}
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
}
