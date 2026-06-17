import { useState, useCallback } from 'react';
import { ethers } from 'ethers';
import { useServiceContract } from './useServiceContract.js';

/**
 * Create-service feature hook: handles form submit (parse price + create on chain).
 * UI only calls submit() and navigates on success.
 */
export function useCreateService() {
  const { createService } = useServiceContract();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const submit = useCallback(
    async ({ title, description, priceEth, category }) => {
      setSubmitting(true);
      setError(null);
      try {
        const priceWei = ethers.utils.parseEther(String(priceEth));
        await createService({ title, description, priceWei, category });
        return { success: true };
      } catch (err) {
        console.error('useCreateService submit', err);
        const message = err.message || 'Failed to create service.';
        setError(message);
        return { success: false, error: message };
      } finally {
        setSubmitting(false);
      }
    },
    [createService]
  );

  return { submit, submitting, error, clearError: () => setError(null) };
}
