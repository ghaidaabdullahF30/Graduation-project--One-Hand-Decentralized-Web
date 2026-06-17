import React, { useState, useRef, useEffect } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import { RequestStatus } from '../../../models/enums.js';
import { RequestStatusCard } from '../../../components/RequestStatusCard.jsx';
import { Modal, Button as AppButton } from '../../../components/index.js';
import { uploadFileToIpfs, getCidFromIpfsUrl, getIpfsUrlForCid, getDeliveryInfo } from '../../../utils/ipfs.js';
import { RatingForm } from '../../ratings/components/RatingForm.jsx';
import { useRatingContract } from '../../ratings/hooks/useRatingContract.js';
import DownloadIcon from '@mui/icons-material/Download';
import { limits, timeouts } from '../../../config/appSettings.js';
import { ethers } from 'ethers';


export function RequestCard({
  request,
  serviceSummary,
  role,
  onFundEscrow,
  onAccept,
  onDecline,
  onSubmitDelivery,
  onConfirmCompletion,
  onReportDispute,
  loading: actionLoading,
}) {
  const [deliveryModalOpen, setDeliveryModalOpen] = useState(false);
  const [deliveryHash, setDeliveryHash] = useState('');
  const [deliveryFilename, setDeliveryFilename] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [downloadLoading, setDownloadLoading] = useState(false);
  const [downloadError, setDownloadError] = useState(null);
  const [hasRated, setHasRated] = useState(false);
  const [ratingModalOpen, setRatingModalOpen] = useState(false);
  const [ratingSubmitting, setRatingSubmitting] = useState(false);
  const [ratingError, setRatingError] = useState(null);
  const fileInputRef = useRef(null);

  const { getRatingIdForRequest, submitRating } = useRatingContract();

  const priceEth =
    serviceSummary?.price != null
      ? Number(ethers.utils.formatEther(serviceSummary.price.toString())).toFixed(4)
      : '—';
  const isPending = request.status === RequestStatus.PENDING;
  const isAccepted = request.status === RequestStatus.ACCEPTED || request.status === RequestStatus.IN_PROGRESS;
  const isDelivered = request.status === RequestStatus.DELIVERED;
  const isCompleted = request.status === RequestStatus.COMPLETED;
  const isDeclined = request.status === RequestStatus.DECLINED;
  const isRefunded = request.status === RequestStatus.REFUNDED;
  const canReportDispute =
    onReportDispute &&
    (role === 'requester' || role === 'provider') &&
    (request.status === RequestStatus.ACCEPTED || request.status === RequestStatus.IN_PROGRESS || request.status === RequestStatus.DELIVERED);
  const hasDeposited =
    request.amountDeposited != null &&
    (typeof request.amountDeposited.gt === 'function' ? request.amountDeposited.gt(0) : Number(request.amountDeposited) > 0);
  const canFund = role === 'requester' && isPending && !hasDeposited;
  const canAccept = role === 'provider' && isPending && hasDeposited;
  const canDecline = role === 'provider' && isPending;
  const canSubmitDelivery = role === 'provider' && isAccepted;
  const canConfirm = role === 'requester' && isDelivered;
  const canRate = role === 'requester' && isCompleted && !hasRated;

  useEffect(() => {
    if (!isCompleted || role !== 'requester') return;
    let cancelled = false;
    getRatingIdForRequest(request.requestId).then((id) => {
      if (!cancelled) setHasRated(id > 0);
    });
    return () => { cancelled = true; };
  }, [isCompleted, role, request.requestId, getRatingIdForRequest]);

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > limits.maxUploadBytes) {
      setUploadError(`File too large. Max ${Math.round(limits.maxUploadBytes / 1024 / 1024)} MB.`);
      return;
    }
    setUploadError(null);
    setUploading(true);
    try {
      const { cid } = await uploadFileToIpfs(file, timeouts.uploadTimeoutMs);
      setDeliveryHash(cid);
      setDeliveryFilename(file.name || '');
    } catch (err) {
      setUploadError(err.message || 'Upload failed.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmitDelivery = async () => {
    const cid = getCidFromIpfsUrl(deliveryHash) || deliveryHash.trim();
    if (!onSubmitDelivery || !cid) return;
    const payload = deliveryFilename ? `${deliveryFilename}|${cid}` : cid;
    setSubmitting(true);
    setUploadError(null);
    try {
      await onSubmitDelivery(request.requestId, payload);
      setDeliveryModalOpen(false);
      setDeliveryHash('');
      setDeliveryFilename('');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitRating = async (ratingValue, comment) => {
    setRatingSubmitting(true);
    setRatingError(null);
    try {
      await submitRating(request.serviceId, request.requestId, ratingValue, comment);
      setHasRated(true);
      setRatingModalOpen(false);
    } catch (err) {
      console.error('Submit rating error', err);
      setRatingError(err.message || 'Failed to submit rating.');
    } finally {
      setRatingSubmitting(false);
    }
  };

  const handleDownloadDelivery = async () => {
    const { cid, filename } = getDeliveryInfo(request.deliveryIpfsHash);
    if (!cid) return;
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
      console.error('Delivery download error', err);
      setDownloadError(err.message || 'Download failed.');
    } finally {
      setDownloadLoading(false);
    }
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
        <Typography variant="subtitle1" fontWeight={600} component={RouterLink} to={`/services/${request.serviceId}`} sx={{ color: 'primary.main', textDecoration: 'none' }}>
          {serviceSummary?.title ?? `Service #${request.serviceId}`}
        </Typography>
        <RequestStatusCard status={request.status} />
        <Typography variant="body2" color="text.secondary">
          Request #{request.requestId} · {priceEth} ETH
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
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1.5 }}>
        {canFund && onFundEscrow && serviceSummary?.price != null && (
          <AppButton
            size="small"
            onClick={() => onFundEscrow(request.requestId, serviceSummary.price)}
            loading={actionLoading === 'fund'}
          >
            Fund escrow
          </AppButton>
        )}
        {canAccept && onAccept && (
          <AppButton
            size="small"
            variant="contained"
            onClick={() => onAccept(request.requestId)}
            loading={actionLoading === 'accept'}
          >
            Accept
          </AppButton>
        )}
        {canDecline && onDecline && (
          <Button
            size="small"
            variant="outlined"
            color="error"
            onClick={() => onDecline(request.requestId)}
            disabled={!!actionLoading}
          >
            Decline
          </Button>
        )}
        {canSubmitDelivery && onSubmitDelivery && (
          <>
            <Button size="small" variant="outlined" onClick={() => setDeliveryModalOpen(true)}>
              Submit delivery
            </Button>
            <Modal
              open={deliveryModalOpen}
              onClose={() => {
                if (submitting || uploading) return;
                setDeliveryModalOpen(false);
                setDeliveryHash('');
                setDeliveryFilename('');
                setUploadError(null);
              }}
              title="Submit delivery"
              actions={
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <AppButton
                    variant="outlined"
                    onClick={() => {
                      setDeliveryModalOpen(false);
                      setDeliveryHash('');
                      setDeliveryFilename('');
                      setUploadError(null);
                    }}
                    disabled={submitting || uploading}
                  >
                    Cancel
                  </AppButton>
                  <AppButton onClick={handleSubmitDelivery} loading={submitting} disabled={!deliveryHash.trim() || uploading}>
                    Submit
                  </AppButton>
                </Box>
              }
            >
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Upload file to IPFS (max {Math.round(limits.maxUploadBytes / 1024 / 1024)} MB)
                  </Typography>
                  <Button
                    variant="outlined"
                    component="label"
                    disabled={uploading}
                    fullWidth
                  >
                    {uploading ? 'Uploading…' : 'Choose file'}
                    <input
                      ref={fileInputRef}
                      type="file"
                      hidden
                      onChange={handleFileSelect}
                    />
                  </Button>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  Or paste IPFS hash or gateway link:
                </Typography>
                <TextField
                  label="IPFS hash or link"
                  value={deliveryHash}
                  onChange={(e) => { setDeliveryHash(e.target.value); setDeliveryFilename(''); setUploadError(null); }}
                  fullWidth
                  size="small"
                  placeholder="Qm... or https://..."
                  error={!!uploadError}
                  helperText={uploadError}
                />
              </Box>
            </Modal>
          </>
        )}
        {canConfirm && onConfirmCompletion && (
          <AppButton
            size="small"
            variant="contained"
            color="primary"
            onClick={() => onConfirmCompletion(request.requestId)}
            loading={actionLoading === 'confirm'}
          >
            Confirm completion
          </AppButton>
        )}
        {canReportDispute && (
          <Button
            size="small"
            variant="outlined"
            color="warning"
            onClick={() => onReportDispute(request.requestId)}
            disabled={!!actionLoading}
          >
            Report dispute
          </Button>
        )}
        {canRate && (
          <>
            <Button
              size="small"
              variant="outlined"
              startIcon={<StarBorderIcon />}
              onClick={() => { setRatingModalOpen(true); setRatingError(null); }}
            >
              Rate this service
            </Button>
            <Modal
              open={ratingModalOpen}
              onClose={() => !ratingSubmitting && setRatingModalOpen(false)}
              title="Rate this service"
              actions={null}
            >
              {ratingError && (
                <Typography variant="body2" color="error" sx={{ mb: 2 }}>
                  {ratingError}
                </Typography>
              )}
              <RatingForm
                onSubmit={handleSubmitRating}
                submitting={ratingSubmitting}
                onCancel={() => setRatingModalOpen(false)}
              />
            </Modal>
          </>
        )}
      </Box>
    </Box>
  );
}
