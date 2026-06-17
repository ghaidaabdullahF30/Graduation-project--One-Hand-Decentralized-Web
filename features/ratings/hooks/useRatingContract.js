import { useCallback } from 'react';
import { ethers } from 'ethers';
import { CONTRACT_ADDRESSES } from '../../../config/constants.js';
import { RatingAbi } from '../../../config/abis/RatingAbi.js';
import { Rating } from '../../../models/Rating.js';

const address = CONTRACT_ADDRESSES.Rating;

function getProvider() {
  if (typeof window === 'undefined' || !window.ethereum) return null;
  return new ethers.providers.Web3Provider(window.ethereum);
}

function getReadOnlyContract() {
  if (!address) return null;
  const provider = getProvider();
  if (!provider) return null;
  return new ethers.Contract(address, RatingAbi, provider);
}

function getWriteContract() {
  if (!address) throw new Error('Rating contract address is not configured');
  const provider = getProvider();
  if (!provider) throw new Error('Wallet provider not available');
  const signer = provider.getSigner();
  return new ethers.Contract(address, RatingAbi, signer);
}

/**
 * Rating contract hook: submit rating, get rating by id, check if request rated, list ratings for service.
 */
export function useRatingContract() {
  const submitRating = useCallback(async (serviceId, requestId, rating, comment) => {
    const contract = getWriteContract();
    const tx = await contract.submitRating(
      serviceId,
      requestId,
      Math.min(5, Math.max(1, Number(rating))),
      comment || ''
    );
    await tx.wait();
    return tx;
  }, []);

  const getRating = useCallback(async (ratingId) => {
    const contract = getReadOnlyContract();
    if (!contract) return null;
    const raw = await contract.getRating(ratingId);
    if (!raw || raw.ratingId == null) return null;
    return Rating.fromContract(raw);
  }, []);

  const getRatingIdForRequest = useCallback(async (requestId) => {
    const contract = getReadOnlyContract();
    if (!contract || requestId == null) return 0;
    const id = await contract.getRatingIdForRequest(requestId);
    return id?.toNumber ? id.toNumber() : Number(id ?? 0);
  }, []);

  const getRatingIdsForService = useCallback(async (serviceId) => {
    const contract = getReadOnlyContract();
    if (!contract || serviceId == null) return [];
    const ids = await contract.getRatingIdsForService(serviceId);
    return (ids || []).map((id) => (id?.toNumber ? id.toNumber() : Number(id)));
  }, []);

  const getRatingCountForService = useCallback(async (serviceId) => {
    const contract = getReadOnlyContract();
    if (!contract || serviceId == null) return 0;
    const count = await contract.getRatingCountForService(serviceId);
    return count?.toNumber ? count.toNumber() : Number(count ?? 0);
  }, []);

  return {
    contractAddress: address,
    submitRating,
    getRating,
    getRatingIdForRequest,
    getRatingIdsForService,
    getRatingCountForService,
  };
}
