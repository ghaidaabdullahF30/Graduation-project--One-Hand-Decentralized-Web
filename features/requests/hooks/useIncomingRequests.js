import { useState, useCallback } from 'react';
import { useWalletContext } from '../../../context/WalletContext.jsx';
import { useRequestsList } from './useRequestsList.js';
import { useServiceRequestContract } from './useServiceRequestContract.js';

/**
 * Incoming-requests feature hook: list as provider + accept, decline, submit delivery.
 * UI only consumes requests, loading, error, and action callbacks.
 */
export function useIncomingRequests() {
  const { address: walletAddress } = useWalletContext();
  const { requests, loading, error, refresh } = useRequestsList('provider', walletAddress);
  const { acceptRequest, declineRequest, submitDelivery, openDispute } = useServiceRequestContract();
  const [actionLoading, setActionLoading] = useState(null);

  const accept = useCallback(async (requestId) => {
    setActionLoading('accept');
    try {
      await acceptRequest(requestId);
      await refresh();
    } finally {
      setActionLoading(null);
    }
  }, [acceptRequest, refresh]);

  const decline = useCallback(async (requestId) => {
    setActionLoading('decline');
    try {
      await declineRequest(requestId);
      await refresh();
    } finally {
      setActionLoading(null);
    }
  }, [declineRequest, refresh]);

  const submitDeliveryAction = useCallback(async (requestId, deliveryIpfsHash) => {
    setActionLoading('delivery');
    try {
      await submitDelivery(requestId, deliveryIpfsHash);
      await refresh();
    } finally {
      setActionLoading(null);
    }
  }, [submitDelivery, refresh]);

  const reportDispute = useCallback(async (requestId) => {
    setActionLoading('dispute');
    try {
      await openDispute(requestId);
      await refresh();
    } finally {
      setActionLoading(null);
    }
  }, [openDispute, refresh]);

  return {
    walletAddress,
    requests,
    loading,
    error,
    refresh,
    accept,
    decline,
    submitDeliveryAction,
    reportDispute,
    actionLoading,
  };
}
