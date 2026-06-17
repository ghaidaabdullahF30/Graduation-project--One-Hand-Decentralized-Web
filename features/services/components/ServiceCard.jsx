import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import { CardClickable } from '../../../components/index.js';
import { formatAddress } from '../../../utils/formatAddress.js';
import { Service } from '../../../models/Service.js';
import { ethers } from 'ethers';

/**
 * Pretty service card used in Browse and other listings.
 * @param {Object} props
 * @param {Service} props.service
 * @param {function} [props.onClick]
 */
export function ServiceCard({ service, onClick }) {
  if (!(service instanceof Service)) {
    // Accept plain objects too
    service = Service.fromJson(service || {});
  }

  const priceEth =
    service.price != null
      ? Number(ethers.utils.formatEther(service.price)).toFixed(3)
      : '';

  return (
    <CardClickable
      onClick={onClick}
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        p: 2,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 1 }}>
        <Typography variant="subtitle1" fontWeight={600} sx={{ mr: 1, overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {service.title || 'Untitled service'}
        </Typography>
        {service.category && (
          <Chip size="small" label={service.category} sx={{ ml: 1 }} />
        )}
      </Box>

      <Typography
        variant="body2"
        color="text.secondary"
        sx={{
          mb: 1.5,
          overflow: 'hidden',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
        }}
      >
        {service.description || 'No description provided yet.'}
      </Typography>

      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 'auto' }}>
        <Box>
          <Typography variant="body2" fontWeight={600}>
            {priceEth ? `${priceEth} ETH` : 'Free'}
          </Typography>
          {service.userId ? (
            <Typography variant="caption" color="text.secondary">
              Service #{service.serviceId}
            </Typography>
          ) : null}
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <StarBorderIcon sx={{ fontSize: 18, color: 'warning.main' }} />
            <Typography variant="caption" color="text.secondary">
              {service.averageRating != null ? service.averageRating.toFixed(1) : '—'}{' '}
              {service.reviewCount != null ? `(${service.reviewCount})` : ''}
            </Typography>
          </Box>
        </Box>
      </Box>

      <Box sx={{ mt: 1 }}>
        {service.walletAddress && (
          <Typography variant="caption" color="text.secondary">
            {service.providerName
              ? `${service.providerName} · ${formatAddress(service.walletAddress)}`
              : `Provider: ${formatAddress(service.walletAddress)}`}
          </Typography>
        )}
      </Box>
    </CardClickable>
  );
}

