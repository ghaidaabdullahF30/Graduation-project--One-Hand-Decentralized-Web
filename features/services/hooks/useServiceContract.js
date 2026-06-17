import { useCallback } from 'react';
import { CONTRACT_ADDRESSES } from '../../../config/constants.js';
import { ServiceAbi } from '../../../config/abis/ServiceAbi.js';
import { getReadContract, getWriteContract } from '../../../utils/web3.js';

const address = CONTRACT_ADDRESSES.Service;

/**
 * Hook for write operations on Service contract (create/update/deactivate).
 * Read operations (listing) are handled by useServicesList.
 */
export function useServiceContract() {
  const createService = useCallback(async ({ title, description, priceWei, category }) => {
    const contract = getWriteContract(address, ServiceAbi);
    const tx = await contract.createService(title, description, priceWei, category || '');
    await tx.wait();
    return tx;
  }, []);

  const updateService = useCallback(
    async ({ serviceId, title, description, priceWei, category, isActive = true }) => {
      const contract = getWriteContract(address, ServiceAbi);
      const tx = await contract.updateService(
        serviceId,
        title,
        description,
        priceWei,
        category || '',
        isActive
      );
      await tx.wait();
      return tx;
    },
    []
  );

  const deactivateService = useCallback(async (serviceId) => {
    const contract = getWriteContract(address, ServiceAbi);
    const tx = await contract.deactivateService(serviceId);
    await tx.wait();
    return tx;
  }, []);

  const getServiceById = useCallback(async (serviceId) => {
    const contract = getReadContract(address, ServiceAbi);
    if (!contract) return null;
    return contract.getService(serviceId);
  }, []);

  return {
    contractAddress: address,
    createService,
    updateService,
    deactivateService,
    getServiceById,
  };
}

