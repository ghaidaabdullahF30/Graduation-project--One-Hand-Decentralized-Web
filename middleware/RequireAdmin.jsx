import React from 'react';
import { Navigate } from 'react-router-dom';
import { useWalletContext } from '../context/WalletContext.jsx';
import { useAdmin } from '../features/admin/hooks/useAdmin.js';
import { LoadingSpinner } from '../components/LoadingSpinner.jsx';

/**
 * Route guard: user must be connected and in the admin list (User contract); else redirect to home.
 */
export function RequireAdmin({ children }) {
  const { address: walletAddress } = useWalletContext();
  const { isAdmin, loading } = useAdmin(walletAddress);

  if (loading) {
    return <LoadingSpinner message="Checking access…" fullPage />;
  }
  if (!walletAddress || !isAdmin) {
    return <Navigate to="/" replace />;
  }
  return children;
}
