import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { ethers } from 'ethers';
import { useWalletContext } from '../../../context/WalletContext.jsx';
import { CONTRACT_ADDRESSES } from '../../../config/constants.js';
import { UserAbi } from '../../../config/abis/UserAbi.js';
import { getReadContract } from '../../../utils/web3.js';
import { useServiceContract } from './useServiceContract.js';
import { useServiceRequestContract } from '../../requests/hooks/useServiceRequestContract.js';
import { useUserContract } from '../../account/hooks/useUserContract.js';
import { Service } from '../../../models/Service.js';
import { getRevertReason } from '../../../utils/revertReason.js';

/**
 * Service detail feature hook: loads service + provider name, exposes deactivate and requestService.
 * UI only renders and calls actions.
 */
export function useServiceDetail() {
  const { id } = useParams();
  const { address: walletAddress } = useWalletContext();
  const { isRegisteredOnChain } = useUserContract(walletAddress || null);
  const { getServiceById, deactivateService } = useServiceContract();
  const { createRequest, depositToEscrow } = useServiceRequestContract();

  const [service, setService] = useState(null);
  const [providerName, setProviderName] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deactivating, setDeactivating] = useState(false);
  const [requesting, setRequesting] = useState(false);

  // Load service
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
        if (!cancelled) setService(Service.fromContract(raw));
      } catch (err) {
        if (!cancelled) setError(err.message || 'Failed to load service.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [id, getServiceById]);

  // Load provider name from User contract
  useEffect(() => {
    if (!service?.walletAddress || !CONTRACT_ADDRESSES.User) return;
    let cancelled = false;
    const userContract = getReadContract(CONTRACT_ADDRESSES.User, UserAbi);
    if (!userContract) return;
    userContract
      .getProfile(service.walletAddress)
      .then((profile) => {
        if (!cancelled && profile?.name) setProviderName(String(profile.name).trim());
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [service?.walletAddress]);

  const isOwner = Boolean(
    walletAddress &&
    service?.walletAddress &&
    walletAddress.toLowerCase() === service.walletAddress.toLowerCase()
  );
  const canRequest = Boolean(walletAddress) && isRegisteredOnChain;
  const priceEth = service?.price != null
    ? Number(ethers.utils.formatEther(service.price)).toFixed(3)
    : '';

  const deactivate = useCallback(async () => {
    if (service?.serviceId == null) return;
    setDeactivating(true);
    setError(null);
    try {
      await deactivateService(service.serviceId);
      return { success: true };
    } catch (err) {
      setError(err.message || 'Failed to deactivate service.');
      return { success: false };
    } finally {
      setDeactivating(false);
    }
  }, [service?.serviceId, deactivateService]);

  const requestService = useCallback(async () => {
    if (!service?.serviceId || !service?.price) return { success: false };
    if (isOwner) {
      setError('You cannot request your own service. Use a different wallet to request.');
      return { success: false };
    }
    setRequesting(true);
    setError(null);
    try {
      const { requestId } = await createRequest(service.serviceId);
      await depositToEscrow(requestId, service.price);
      return { success: true };
    } catch (err) {
      setError(getRevertReason(err) || err.message || 'Failed to create request or deposit escrow.');
      return { success: false };
    } finally {
      setRequesting(false);
    }
  }, [service?.serviceId, service?.price, isOwner, createRequest, depositToEscrow]);

  return {
    service,
    providerName,
    loading,
    error,
    isOwner,
    canRequest,
    priceEth,
    deactivate,
    deactivating,
    requestService,
    requesting,
  };
}
