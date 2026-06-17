import React from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useEditService } from '../hooks/useEditService.js';
import { ServiceForm } from '../components/ServiceForm.jsx';
import { LoadingSpinner, ErrorMessage } from '../../../components/index.js';

export function EditServicePage() {
  const navigate = useNavigate();
  const {
    service,
    loading,
    error,
    submitting,
    isOwner,
    update,
    initialPriceEth,
  } = useEditService();

  const handleSubmit = async (formData) => {
    const result = await update(formData);
    if (result.success && service) navigate(`/services/${service.serviceId}`);
  };

  if (loading) {
    return <LoadingSpinner message="Loading service…" fullPage />;
  }

  if (error && !service) {
    return (
      <Box sx={{ maxWidth: 720, mx: 'auto', py: 3, px: 2 }}>
        <Button startIcon={<ArrowBackIcon />} component={RouterLink} to="/services" sx={{ mb: 2 }}>
          Back to services
        </Button>
        <ErrorMessage message={error} />
      </Box>
    );
  }

  if (!service) {
    return (
      <Box sx={{ maxWidth: 720, mx: 'auto', py: 3, px: 2 }}>
        <Button startIcon={<ArrowBackIcon />} component={RouterLink} to="/services" sx={{ mb: 2 }}>
          Back to services
        </Button>
        <Typography>Service not found.</Typography>
      </Box>
    );
  }

  if (!isOwner) {
    return (
      <Box sx={{ maxWidth: 720, mx: 'auto', py: 3, px: 2 }}>
        <Button startIcon={<ArrowBackIcon />} component={RouterLink} to="/services" sx={{ mb: 2 }}>
          Back to services
        </Button>
        <ErrorMessage message="Only the provider can edit this service." />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 720, mx: 'auto', py: { xs: 2, sm: 3 }, px: 2 }}>
      <Button
        startIcon={<ArrowBackIcon />}
        component={RouterLink}
        to={`/services/${service.serviceId}`}
        sx={{ mb: 2 }}
      >
        Back to service
      </Button>

      <Typography variant="h4" fontWeight={600} sx={{ mb: 1 }}>
        Edit service
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Update title, price, category, or description. Changes are saved on-chain.
      </Typography>

      {error && (
        <Box sx={{ mb: 2 }}>
          <ErrorMessage message={error} />
        </Box>
      )}

      <ServiceForm
        initialTitle={service.title ?? ''}
        initialDescription={service.description ?? ''}
        initialPriceEth={initialPriceEth}
        initialCategory={service.category ?? ''}
        onSubmit={handleSubmit}
        submitting={submitting}
        submitLabel="Update service"
      />
    </Box>
  );
}
