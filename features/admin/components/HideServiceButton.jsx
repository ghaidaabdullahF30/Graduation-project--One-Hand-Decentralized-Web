import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import BlockIcon from '@mui/icons-material/Block';
import { useAdmin } from '../hooks/useAdmin.js';
import { useWalletContext } from '../../../context/WalletContext.jsx';
import { Button as AppButton } from '../../../components/index.js';

/**
 * Admin-only: hide service from browse list (writes to Firestore). Shown only when current user is admin.
 */
export function HideServiceButton({ serviceId, onHidden }) {
  const navigate = useNavigate();
  const { address } = useWalletContext();
  const { isAdmin, loading: adminLoading, hideService } = useAdmin(address);
  const [hiding, setHiding] = useState(false);
  const [error, setError] = useState(null);

  const handleHide = async () => {
    if (serviceId == null) return;
    setHiding(true);
    setError(null);
    try {
      await hideService(serviceId);
      onHidden?.();
      navigate('/services');
    } catch (err) {
      console.error('Hide service error', err);
      setError(err.message || 'Failed to hide service.');
    } finally {
      setHiding(false);
    }
  };

  if (adminLoading || !isAdmin) return null;

  return (
    <>
      <AppButton
        variant="outlined"
        color="error"
        size="small"
        startIcon={<BlockIcon />}
        onClick={handleHide}
        loading={hiding}
        disabled={hiding}
      >
        Hide service
      </AppButton>
      {error && (
        <Box component="span" sx={{ ml: 1, fontSize: 12, color: 'error.main' }}>
          {error}
        </Box>
      )}
    </>
  );
}
