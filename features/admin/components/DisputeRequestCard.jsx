import React, { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ListItemText from '@mui/material/ListItemText';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import DownloadIcon from '@mui/icons-material/Download';
import { RequestStatus } from '../../../models/enums.js';
import { RequestStatusCard } from '../../../components/RequestStatusCard.jsx';
import { formatAddress } from '../../../utils/formatAddress.js';
import { Button as AppButton } from '../../../components/index.js';
import { getDeliveryInfo, getIpfsUrlForCid } from '../../../utils/ipfs.js';
import { useRequestEnrichment } from '../hooks/useRequestEnrichment.js';
import { useServiceRequestContract } from '../../requests/hooks/useServiceRequestContract.js';
import { LoadingSpinner } from '../../../components/index.js';
import { ethers } from 'ethers';

const ADMIN_RESOLVABLE_STATUSES = [
  RequestStatus.ACCEPTED,
  RequestStatus.IN_PROGRESS,
  RequestStatus.DELIVERED,
  RequestStatus.DISPUTED,
];

/**
 * Admin dispute card: same layout as My Requests RequestCard, with requester/provider info and icon menu for Release/Refund.
 */
export function DisputeRequestCard({ request, onRelease, onRefund, actionLoading }) {
  const [anchorEl, setAnchorEl] = useState(null);
  const [downloadLoading, setDownloadLoading] = useState(false);
  const [downloadError, setDownloadError] = useState(null);

  const { getRequestWithDetails } = useServiceRequestContract();
  const { service, requesterUser, providerUser, loading: enrichmentLoading, error: enrichmentError } = useRequestEnrichment(
    request,
    getRequestWithDetails
  );

  const canResolve = ADMIN_RESOLVABLE_STATUSES.includes(request.status);
  const priceEth =
    service?.price != null
      ? Number(ethers.utils.formatEther(service.price.toString())).toFixed(4)
      : '—';
  const isReleasing = actionLoading?.requestId === request.requestId && actionLoading?.action === 'release';
  const isRefunding = actionLoading?.requestId === request.requestId && actionLoading?.action === 'refund';
  const isBusy = !!actionLoading;

  const requesterName = requesterUser?.name?.trim() ? requesterUser.name : formatAddress(request.requesterAddress);
  const providerName = providerUser?.name?.trim() ? providerUser.name : formatAddress(request.providerAddress);

  const menuOpen = Boolean(anchorEl);
  const handleMenuOpen = (e) => setAnchorEl(e.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  const handleDownloadDelivery = async () => {
    const { cid, filename } = getDeliveryInfo(request.deliveryIpfsHash);
    const url = getIpfsUrlForCid(cid);
    if (!url) return;
    setDownloadLoading(true);
    setDownloadError(null);
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error('Download failed');
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = filename || 'delivery';
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      setDownloadError(err.message || 'Download failed.');
    } finally {
      setDownloadLoading(false);
    }
  };

  const handleRelease = () => {
    handleMenuClose();
    onRelease(request.requestId);
  };
  const handleRefund = () => {
    handleMenuClose();
    onRefund(request.requestId);
  };

  return (
    <Box
      sx={{
        p: 2,
        borderRadius: 2,
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
      }}
    >
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, mb: 1 }}>
        <Typography
          variant="subtitle1"
          fontWeight={600}
          component={RouterLink}
          to={`/services/${request.serviceId}`}
          sx={{ color: 'primary.main', textDecoration: 'none' }}
        >
          {enrichmentLoading ? '…' : (service?.title ?? `Service #${request.serviceId}`)}
        </Typography>
        <RequestStatusCard status={request.status} />
        <Typography variant="body2" color="text.secondary">
          Request #{request.requestId} · {priceEth} ETH
        </Typography>
        {canResolve && (
          <IconButton
            size="small"
            onClick={handleMenuOpen}
            aria-label="Actions"
            aria-controls={menuOpen ? 'dispute-actions-menu' : undefined}
            aria-haspopup="true"
            aria-expanded={menuOpen ? 'true' : undefined}
            sx={{ ml: 'auto' }}
          >
            <MoreVertIcon />
          </IconButton>
        )}
      </Box>

      {enrichmentLoading && (
        <Box sx={{ py: 1 }}>
          <LoadingSpinner message="Loading…" />
        </Box>
      )}
      {enrichmentError && (
        <Typography variant="caption" color="error" sx={{ display: 'block', mb: 0.5 }}>
          {enrichmentError}
        </Typography>
      )}

      {!enrichmentLoading && (
        <>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.25, mb: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Requester: {requesterName}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ wordBreak: 'break-all' }}>
              {request.requesterAddress}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
              Provider: {providerName}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ wordBreak: 'break-all' }}>
              {request.providerAddress}
            </Typography>
          </Box>

          {request.deliveryIpfsHash && (() => {
            const { cid, filename } = getDeliveryInfo(request.deliveryIpfsHash);
            const deliveryUrl = getIpfsUrlForCid(cid);
            return (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, mb: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                  <Typography variant="caption" color="text.secondary">
                    Delivery:
                  </Typography>
                  <AppButton
                    size="small"
                    variant="outlined"
                    startIcon={<DownloadIcon />}
                    onClick={handleDownloadDelivery}
                    loading={downloadLoading}
                    disabled={!deliveryUrl}
                    sx={{ textTransform: 'none' }}
                  >
                    {filename ? `Download ${filename}` : 'Download delivery file'}
                  </AppButton>
                  {deliveryUrl && (
                    <Button
                      size="small"
                      component="a"
                      href={deliveryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      sx={{ textTransform: 'none' }}
                    >
                      Open in new tab
                    </Button>
                  )}
                </Box>
                {downloadError && (
                  <Typography variant="caption" color="error">
                    {downloadError}
                  </Typography>
                )}
              </Box>
            );
          })()}
        </>
      )}

      <Menu
        id="dispute-actions-menu"
        anchorEl={anchorEl}
        open={menuOpen}
        onClose={handleMenuClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <MenuItem onClick={handleRelease} disabled={isBusy}>
          <ListItemText primary={isReleasing ? 'Releasing…' : 'Release to provider'} />
        </MenuItem>
        <MenuItem onClick={handleRefund} disabled={isBusy}>
          <ListItemText primary={isRefunding ? 'Refunding…' : 'Refund to requester'} />
        </MenuItem>
      </Menu>
    </Box>
  );
}
