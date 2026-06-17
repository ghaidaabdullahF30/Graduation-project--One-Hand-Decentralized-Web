import React from 'react';
import { Navigate } from 'react-router-dom';
import { useWalletContext } from '../context/index.js';
import { useUserContract } from '../features/account/hooks/useUserContract.js';

/**
 * Route guard: wallet must be linked to a registered user profile.
 */
export function RequireVerified({ children }) {
  const { address } = useWalletContext();
  const { isRegisteredOnChain, loading } = useUserContract(address || null);
  if (loading) return null;
  if (!isRegisteredOnChain) {
    return <Navigate to="/verify-email" replace />;
  }
  return children;
}
