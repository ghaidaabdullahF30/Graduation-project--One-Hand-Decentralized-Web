import React, { useState, useCallback } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Button from '@mui/material/Button';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import { useServiceDetail } from '../hooks/useServiceDetail.js';
import { RatingDisplay } from '../../ratings/components/RatingDisplay.jsx';
import { HideServiceButton } from '../../admin/components/HideServiceButton.jsx';
import { LoadingSpinner, ErrorMessage, ConfirmModal, Button as AppButton } from '../../../components/index.js';
import { formatAddress } from '../../../utils/formatAddress.js';

export function ServiceDetailPage() {
  const navigate = useNavigate();
  const {
    service,
    providerName,
    loading,
    error,
    isOwner,
    canRequest,
    priceEth,
    deactivate,
    deactivating,
    requestService,
    requesting,
  } = useServiceDetail();

  const [deactivateModalOpen, setDeactivateModalOpen] = useState(false);
  const [requestModalOpen, setRequestModalOpen] = useState(false);

  const handleDeactivate = useCallback(async () => {
    const result = await deactivate();
    if (result.success) {
      setDeactivateModalOpen(false);
      navigate('/services');
    }
  }, [deactivate, navigate]);

  const handleRequestService = useCallback(async () => {
    const result = await requestService();
    if (result.success) {
      setRequestModalOpen(false);
      navigate('/requests');
    }
  }, [requestService, navigate]);

  const handleCloseRequestModal = useCallback(() => {
    if (!requesting) setRequestModalOpen(false);
  }, [requesting]);

  const handleCloseDeactivateModal = useCallback(() => {
    if (!deactivating) setDeactivateModalOpen(false);
  }, [deactivating]);

  if (loading) return <LoadingSpinner message="Loading service…" fullPage />;

  if (error && !service) {
    return (
      <Box sx={{ maxWidth: 800, mx: 'auto', py: { xs: 2, sm: 3 }, px: 2 }}>
        <Button startIcon={<ArrowBackIcon />} component={RouterLink} to="/services" sx={{ mb: 2 }}>
          Back to services
        </Button>
        <ErrorMessage message={error} />
      </Box>
    );
  }

  if (!service) {
    return (
      <Box sx={{ maxWidth: 800, mx: 'auto', py: { xs: 2, sm: 3 }, px: 2 }}>
        <Button startIcon={<ArrowBackIcon />} component={RouterLink} to="/services" sx={{ mb: 2 }}>
          Back to services
        </Button>
        <Typography variant="body1">Service not found.</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 900, mx: 'auto', py: { xs: 2, sm: 3 }, px: 2 }}>
      <Button
        startIcon={<ArrowBackIcon />}
        component={RouterLink}
        to="/services"
        sx={{ mb: 2 }}
      >
        Back to services
      </Button>

      {error && (
        <Box sx={{ mb: 2 }}>
          <ErrorMessage message={error} />
        </Box>
      )}

      <Box
        sx={{
          borderRadius: 3,
          overflow: 'hidden',
          boxShadow: 3,
          bgcolor: 'background.paper',
        }}
      >
        <Box
          sx={(theme) => ({
            height: 120,
            background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
          })}
        />

        <Box sx={{ p: { xs: 2, sm: 3 } }}>
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              justifyContent: 'space-between',
              alignItems: { xs: 'flex-start', sm: 'center' },
              gap: 2,
              mb: 2,
            }}
          >
            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
              <Typography variant="h5" fontWeight={600} gutterBottom>
                {service.title || 'Untitled service'}
              </Typography>
              {service.category && <Chip size="small" label={service.category} />}
            </Box>
            <Box sx={{ textAlign: { xs: 'left', sm: 'right' } }}>
              <Typography variant="h6" fontWeight={600}>
                {priceEth ? `${priceEth} ETH` : 'Free'}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Service #{service.serviceId}
              </Typography>
            </Box>
          </Box>

          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              justifyContent: 'space-between',
              gap: 2,
              mb: 2,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <AccountBalanceWalletIcon sx={{ fontSize: 20, color: 'text.secondary' }} />
              <Typography variant="body2" color="text.secondary">
                {providerName
                  ? `${providerName} · ${formatAddress(service.walletAddress || '')}`
                  : formatAddress(service.walletAddress || '')}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <StarBorderIcon sx={{ fontSize: 20, color: 'warning.main' }} />
              <RatingDisplay serviceId={service.serviceId} compact />
            </Box>
          </Box>

          <Divider sx={{ my: 2 }} />

          <Typography variant="subtitle1" fontWeight={600} gutterBottom>
            About this service
          </Typography>
          <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
            {service.description || 'No description yet.'}
          </Typography>

          <Divider sx={{ my: 2 }} />

          <Typography variant="subtitle1" fontWeight={600} gutterBottom>
            Ratings & reviews
          </Typography>
          <RatingDisplay serviceId={service.serviceId} />

          <Divider sx={{ my: 3 }} />

          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { xs: 'stretch', sm: 'center' },
              justifyContent: 'space-between',
              gap: 2,
            }}
          >
            <Box sx={{ color: 'text.secondary', fontSize: 13 }}>
              {isOwner ? (
                <Typography variant="body2" color="text.secondary">
                  You are the provider of this service.
                </Typography>
              ) : (
                <>
                  <Typography variant="body2" color="text.secondary">
                    Request the service to lock the price in escrow. After the provider accepts and
                    delivers, you confirm to release payment.
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Sign in, verify your email, and connect your wallet to request.
                  </Typography>
                </>
              )}
            </Box>

            <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
              {isOwner ? (
                <>
                  <AppButton
                    component={RouterLink}
                    to={`/services/${service.serviceId}/edit`}
                    variant="outlined"
                    size="large"
                  >
                    Edit service
                  </AppButton>
                  <Button
                    variant="outlined"
                    color="error"
                    size="large"
                    onClick={() => setDeactivateModalOpen(true)}
                  >
                    Deactivate service
                  </Button>
                </>
              ) : (
                <AppButton
                  variant="contained"
                  size="large"
                  disabled={!canRequest}
                  onClick={() => setRequestModalOpen(true)}
                >
                  Request service
                </AppButton>
              )}
            </Box>

            <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
              <HideServiceButton serviceId={service?.serviceId} />
            </Box>
          </Box>

          <ConfirmModal
            open={deactivateModalOpen}
            onClose={handleCloseDeactivateModal}
            onConfirm={handleDeactivate}
            title="Deactivate service"
            message="This service will be hidden from the browse list and no longer available for new requests. You can create a new service later. Continue?"
            confirmLabel="Deactivate"
            confirmColor="error"
            loading={deactivating}
          />

          <ConfirmModal
            open={requestModalOpen}
            onClose={handleCloseRequestModal}
            onConfirm={handleRequestService}
            title="Request service"
            message={`This will create a request and lock ${priceEth || '—'} ETH in escrow. You will sign two transactions (create request, then deposit). The provider can then accept and deliver. Continue?`}
            confirmLabel="Create request & pay escrow"
            loading={requesting}
          />
        </Box>
      </Box>
    </Box>
  );
}
