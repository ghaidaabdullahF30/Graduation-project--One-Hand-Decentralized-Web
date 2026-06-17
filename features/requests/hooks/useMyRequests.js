import { useState, useCallback } from 'react';
import { useWalletContext } from '../../../context/WalletContext.jsx';
import { useRequestsList } from './useRequestsList.js';
import { useServiceRequestContract } from './useServiceRequestContract.js';

/**
 * My-requests feature hook: list as requester + fund escrow + confirm completion.
 * UI only consumes requests, loading, error, and action callbacks.
 */
export function useMyRequests() {
  const { address: walletAddress } = useWalletContext();
  const { requests, loading, error, refresh } = useRequestsList('requester', walletAddress);
  const { depositToEscrow, confirmCompletion, openDispute } = useServiceRequestContract();
  const [actionLoading, setActionLoading] = useState(null);

  const fundEscrow = useCallback(async (requestId, valueWei) => {
    setActionLoading('fund');
    try {
      await depositToEscrow(requestId, valueWei);
      await refresh();
    } finally {
      setActionLoading(null);
    }
  }, [depositToEscrow, refresh]);

  const confirmCompletionAction = useCallback(async (requestId) => {
    setActionLoading('confirm');
    try {
      await confirmCompletion(requestId);
      await refresh();
    } finally {
      setActionLoading(null);
    }
  }, [confirmCompletion, refresh]);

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
    fundEscrow,
    confirmCompletionAction,
    reportDispute,
    actionLoading,
  };
}
