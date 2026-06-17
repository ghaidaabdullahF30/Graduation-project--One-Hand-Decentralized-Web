import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { useWalletContext } from '../../../context/index.js';
import { useUserContract } from '../../account/hooks/useUserContract.js';
import { VerifyCodeForm } from '../components/VerifyCodeForm.jsx';

/**
 * Verify university email and register wallet on-chain.
 */
export function VerifyEmailPage() {
  const navigate = useNavigate();
  const { address: walletAddress } = useWalletContext();
  const { isRegisteredOnChain, loading } = useUserContract(walletAddress || null);

  useEffect(() => {
    if (!walletAddress) {
      navigate('/connect-wallet', { state: { from: { pathname: '/verify-email' } }, replace: true });
      return;
    }
    if (!loading && isRegisteredOnChain) {
      navigate('/', { replace: true });
    }
  }, [walletAddress, isRegisteredOnChain, loading, navigate]);

  if (!walletAddress || isRegisteredOnChain) {
    return null;
  }

  return (
    <Box sx={{ p: 3, maxWidth: 520, mx: 'auto' }}>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h5" gutterBottom align="center">
          Verify your email
        </Typography>
        <Typography color="text.secondary" align="center" sx={{ mb: 2 }}>
          Enter your name and Taibah University email, then use the virtual verification code.
        </Typography>
        <VerifyCodeForm walletAddress={walletAddress ?? undefined} />
      </Paper>
    </Box>
  );
}
