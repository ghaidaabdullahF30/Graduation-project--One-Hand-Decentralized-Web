import React from 'react';
import Chip from '@mui/material/Chip';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { RequestStatus } from '../models/enums.js';
import { getRequestStatusLabel } from '../models/enums.js';

/**
 * Maps request status to MUI Chip color.
 * @param {number} status - RequestStatus enum value
 * @returns {'default'|'primary'|'secondary'|'error'|'info'|'success'|'warning'}
 */
function getStatusColor(status) {
  const map = {
    [RequestStatus.PENDING]: 'warning',
    [RequestStatus.ACCEPTED]: 'info',
    [RequestStatus.DECLINED]: 'default',
    [RequestStatus.IN_PROGRESS]: 'info',
    [RequestStatus.DELIVERED]: 'primary',
    [RequestStatus.COMPLETED]: 'success',
    [RequestStatus.REFUNDED]: 'default',
    [RequestStatus.DISPUTED]: 'error',
  };
  return map[status] ?? 'default';
}

/**
 * Request status as a colored chip/card. Use anywhere a request status is shown.
 * @param {number} status - RequestStatus enum value
 * @param {'chip'|'card'} [variant='chip'] - chip = compact Chip; card = small card with label
 * @param {object} [sx] - extra MUI sx
 */
export function RequestStatusCard({ status, variant = 'chip', size = 'small', sx = {} }) {
  const label = getRequestStatusLabel(status);
  const color = getStatusColor(status);

  if (variant === 'card') {
    return (
      <Box
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          px: 1.25,
          py: 0.5,
          borderRadius: 1,
          bgcolor: `${color}.main`,
          color: `${color}.contrastText`,
          ...sx,
        }}
      >
        <Typography variant="caption" fontWeight={600}>
          {label}
        </Typography>
      </Box>
    );
  }

  return (
    <Chip
      size={size}
      label={label}
      color={color}
      sx={sx}
    />
  );
}
