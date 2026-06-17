import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useNavigate } from 'react-router-dom';
import { ServiceForm } from '../components/ServiceForm.jsx';
import { useCreateService } from '../hooks/useCreateService.js';
import { ErrorMessage } from '../../../components/index.js';

export function CreateServicePage() {
  const navigate = useNavigate();
  const { submit, submitting, error } = useCreateService();

  const handleSubmit = async (formData) => {
    const result = await submit(formData);
    if (result.success) navigate('/services');
  };

  return (
    <Box sx={{ maxWidth: 720, mx: 'auto', py: { xs: 2, sm: 3 }, px: 2 }}>
      <Typography variant="h4" fontWeight={600} sx={{ mb: 1 }}>
        Create a service
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Describe what you offer to other Taibah University students. Make your title and description clear.
      </Typography>

      {error && (
        <Box sx={{ mb: 2 }}>
          <ErrorMessage message={error} />
        </Box>
      )}

      <ServiceForm onSubmit={handleSubmit} submitting={submitting} />
    </Box>
  );
}
