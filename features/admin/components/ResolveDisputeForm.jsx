import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import Link from '@mui/material/Link';
import { RequestStatus } from '../../../models/enums.js';
import { getRequestStatusLabel } from '../../../models/enums.js';
import { formatAddress } from '../../../utils/formatAddress.js';
import { Button as AppButton } from '../../../components/index.js';
import { ethers } from 'ethers';
import { getIpfsUrlForCid } from '../../../utils/ipfs.js';

/** Statuses where admin can release or refund (contract allows these + Disputed). */
const ADMIN_RESOLVABLE_STATUSES = [
  RequestStatus.ACCEPTED,
  RequestStatus.IN_PROGRESS,
  RequestStatus.DELIVERED,
  RequestStatus.DISPUTED,
];

/**
 * Shows request details, service info, requester/provider info, and admin actions.
 */
export function ResolveDisputeForm({
  request,
  service = null,
  requesterUser = null,
  providerUser = null,
  onRelease,
  onRefund,
  loading,
}) {
  if (!request) return null;

  const statusLabel = getRequestStatusLabel(request.status);
  const canResolve = ADMIN_RESOLVABLE_STATUSES.includes(request.status);
  const amountEth =
    request.amountDeposited != null
      ? Number(ethers.utils.formatEther(request.amountDeposited.toString())).toFixed(4)
      : '—';
  const priceEth =
    service?.price != null
      ? Number(ethers.utils.formatEther(service.price.toString())).toFixed(4)
      : null;
  const deliveryUrl =
    request.deliveryIpfsHash && request.deliveryIpfsHash.trim()
      ? getIpfsUrlForCid(request.deliveryIpfsHash.trim())
      : null;

  return (
    <Box sx={{ mt: 2, p: 2, borderRadius: 2, bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}>
      <Typography variant="subtitle1" fontWeight={600} gutterBottom>
        Request #{request.requestId}
      </Typography>
      <Typography variant="body2" color="text.secondary" gutterBottom>
        Status: {statusLabel}
      </Typography>
      <Divider sx={{ my: 1.5 }} />

      {/* Service info */}
      <Typography variant="subtitle2" fontWeight={600} gutterBottom>
        Service
      </Typography>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, mb: 2 }}>
        {service ? (
          <>
            <Typography variant="body2">{service.title || '—'}</Typography>
            <Typography variant="body2" color="text.secondary">
              ID: {request.serviceId} · Category: {service.category || '—'}
              {priceEth != null ? ` · Price: ${priceEth} ETH` : ''}
            </Typography>
          </>
        ) : (
          <Typography variant="body2" color="text.secondary">
            Service ID: {request.serviceId} (loading…)
          </Typography>
        )}
      </Box>
      <Divider sx={{ my: 1.5 }} />

      {/* Requester */}
      <Typography variant="subtitle2" fontWeight={600} gutterBottom>
        Requester
      </Typography>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, mb: 2 }}>
        <Typography variant="body2">
          {requesterUser?.name?.trim() ? requesterUser.name : formatAddress(request.requesterAddress)}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {request.requesterAddress}
        </Typography>
      </Box>
      <Divider sx={{ my: 1.5 }} />

      {/* Provider */}
      <Typography variant="subtitle2" fontWeight={600} gutterBottom>
        Provider
      </Typography>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, mb: 2 }}>
        <Typography variant="body2">
          {providerUser?.name?.trim() ? providerUser.name : formatAddress(request.providerAddress)}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {request.providerAddress}
        </Typography>
      </Box>
      <Divider sx={{ my: 1.5 }} />

      {/* Escrow & delivery */}
      <Typography variant="body2" fontWeight={600}>
        Escrow: {amountEth} ETH
      </Typography>
      {deliveryUrl && (
        <Typography variant="body2" sx={{ mt: 0.5 }}>
          Delivery:{' '}
          <Link href={deliveryUrl} target="_blank" rel="noopener noreferrer">
            View delivery
          </Link>
        </Typography>
      )}

      {!canResolve && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
          Admin cannot resolve this request (wrong status). Only Accepted, In progress, Delivered, or Disputed can be released or refunded.
        </Typography>
      )}

      {canResolve && (
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mt: 2 }}>
          <AppButton
            variant="contained"
            color="primary"
            onClick={() => onRelease(request.requestId)}
            loading={loading === 'release'}
            disabled={!!loading}
          >
            Release to provider
          </AppButton>
          <AppButton
            variant="outlined"
            color="error"
            onClick={() => onRefund(request.requestId)}
            loading={loading === 'refund'}
            disabled={!!loading}
          >
            Refund to requester
          </AppButton>
        </Box>
      )}
    </Box>
  );
}
