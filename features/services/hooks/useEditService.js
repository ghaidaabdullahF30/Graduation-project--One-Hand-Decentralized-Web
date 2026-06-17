import { useEffect, useState, useCallback } from 'react';
import { ethers } from 'ethers';
import { useParams } from 'react-router-dom';
import { useWalletContext } from '../../../context/WalletContext.jsx';
import { useServiceContract } from './useServiceContract.js';
import { Service } from '../../../models/Service.js';

/**
 * Edit-service feature hook: loads service by id, checks ownership, exposes update.
 * UI only renders and calls update().
 */
export function useEditService() {
  const { id } = useParams();
  const { address: walletAddress } = useWalletContext();
  const { getServiceById, updateService } = useServiceContract();

  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!id) {
        setError('Missing service id.');
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const raw = await getServiceById(Number(id));
        if (!raw || !raw.provider || raw.provider === ethers.constants.AddressZero) {
          if (!cancelled) {
            setService(null);
            setError('Service not found.');
          }
          return;
        }
        if (!cancelled) {
          setService(Service.fromContract(raw));
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Failed to load service.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [id, getServiceById]);

  const isOwner = Boolean(
    walletAddress &&
    service?.walletAddress &&
    walletAddress.toLowerCase() === service.walletAddress.toLowerCase()
  );

  const update = useCallback(
    async ({ title, description, priceEth, category }) => {
      if (!service || !isOwner) return { success: false };
      setSubmitting(true);
      setError(null);
      try {
        const priceWei = ethers.utils.parseEther(String(priceEth));
        await updateService({
          serviceId: service.serviceId,
          title,
          description,
          priceWei,
          category,
          isActive: true,
        });
        return { success: true };
      } catch (err) {
        console.error('useEditService update', err);
        const message = err.message || 'Failed to update service.';
        setError(message);
        return { success: false, error: message };
      } finally {
        setSubmitting(false);
      }
    },
    [service, isOwner, updateService]
  );

  const initialPriceEth =
    service?.price != null
      ? ethers.utils.formatEther(service.price.toString())
      : '';

  return {
    service,
    loading,
    error,
    submitting,
    isOwner,
    update,
    initialPriceEth,
  };
}
