import { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import { CONTRACT_ADDRESSES } from '../../../config/constants.js';
import { UserAbi } from '../../../config/abis/UserAbi.js';
import { ServiceAbi } from '../../../config/abis/ServiceAbi.js';
import { useServiceRequestContract } from '../../requests/hooks/useServiceRequestContract.js';

const USER_CONTRACT_ADDRESS = CONTRACT_ADDRESSES.User;
const SERVICE_CONTRACT_ADDRESS = CONTRACT_ADDRESSES.Service;

function getProvider() {
  if (typeof window === 'undefined' || !window.ethereum) return null;
  return new ethers.providers.Web3Provider(window.ethereum);
}

/**
 * Admin feature hook: isAdmin from User contract; hideService, adminRelease, adminRefund on-chain only (no Firestore).
 */
export function useAdmin(walletAddress) {
  const { adminRelease: adminReleaseTx, adminRefund: adminRefundTx } = useServiceRequestContract();

  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!walletAddress || !USER_CONTRACT_ADDRESS) {
      setIsAdmin(false);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    const provider = getProvider();
    if (!provider) {
      setIsAdmin(false);
      setLoading(false);
      return;
    }
    const userContract = new ethers.Contract(USER_CONTRACT_ADDRESS, UserAbi, provider);
    userContract
      .isAdmin(walletAddress)
      .then((result) => {
        if (!cancelled) setIsAdmin(Boolean(result));
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || 'Failed to check admin status');
          setIsAdmin(false);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [walletAddress]);

  const hideService = useCallback(async (serviceId) => {
    if (!SERVICE_CONTRACT_ADDRESS) throw new Error('Service contract not configured');
    const provider = getProvider();
    if (!provider) throw new Error('Wallet provider not available');
    const signer = provider.getSigner();
    const contract = new ethers.Contract(SERVICE_CONTRACT_ADDRESS, ServiceAbi, signer);
    const tx = await contract.setServiceHidden(serviceId, true);
    await tx.wait();
  }, []);

  const adminRelease = useCallback(
    async (requestId) => {
      await adminReleaseTx(requestId);
    },
    [adminReleaseTx]
  );

  const adminRefund = useCallback(
    async (requestId) => {
      await adminRefundTx(requestId);
    },
    [adminRefundTx]
  );

  return {
    isAdmin,
    loading,
    error,
    hideService,
    adminRelease,
    adminRefund,
  };
}
