import { useCallback } from 'react';
import { ethers } from 'ethers';
import { CONTRACT_ADDRESSES } from '../../../config/constants.js';
import { ServiceRequestAbi } from '../../../config/abis/ServiceRequestAbi.js';
import { getReadContract, getWriteContract } from '../../../utils/web3.js';

const address = CONTRACT_ADDRESSES.ServiceRequest;

export function useServiceRequestContract() {
  const createRequest = useCallback(async (serviceId) => {
    const contract = getWriteContract(address, ServiceRequestAbi);
    const tx = await contract.createRequest(serviceId, { gasLimit: 400000 });
    await tx.wait();
    const count = await contract.getRequestCount();
    const requestId = count?.toNumber ? count.toNumber() : Number(count ?? 0);
    return { tx, requestId };
  }, []);

  const depositToEscrow = useCallback(async (requestId, valueWei) => {
    const contract = getWriteContract(address, ServiceRequestAbi);
    const value = valueWei != null && typeof valueWei === 'object' && valueWei._hex
      ? valueWei
      : ethers.BigNumber.from(valueWei ?? 0);
    const tx = await contract.depositToEscrow(requestId, { value });
    await tx.wait();
    return tx;
  }, []);

  const acceptRequest = useCallback(async (requestId) => {
    const contract = getWriteContract(address, ServiceRequestAbi);
    const tx = await contract.acceptRequest(requestId);
    await tx.wait();
    return tx;
  }, []);

  const declineRequest = useCallback(async (requestId) => {
    const contract = getWriteContract(address, ServiceRequestAbi);
    const tx = await contract.declineRequest(requestId);
    await tx.wait();
    return tx;
  }, []);

  const submitDelivery = useCallback(async (requestId, deliveryIpfsHash) => {
    const contract = getWriteContract(address, ServiceRequestAbi);
    const tx = await contract.submitDelivery(requestId, deliveryIpfsHash || '');
    await tx.wait();
    return tx;
  }, []);

  const confirmCompletion = useCallback(async (requestId) => {
    const contract = getWriteContract(address, ServiceRequestAbi);
    const tx = await contract.confirmCompletion(requestId);
    await tx.wait();
    return tx;
  }, []);

  const getRequest = useCallback(async (requestId) => {
    const contract = getReadContract(address, ServiceRequestAbi);
    if (!contract) return null;
    return contract.getRequest(requestId);
  }, []);

  const getRequestWithDetails = useCallback(async (requestId) => {
    const contract = getReadContract(address, ServiceRequestAbi);
    if (!contract || !contract.getRequestWithDetails) return null;
    return contract.getRequestWithDetails(requestId);
  }, []);

  const getRequestCount = useCallback(async () => {
    const contract = getReadContract(address, ServiceRequestAbi);
    if (!contract) return 0;
    return contract.getRequestCount();
  }, []);

  const getRequestIdsByRequester = useCallback(async (walletAddress) => {
    const contract = getReadContract(address, ServiceRequestAbi);
    if (!contract || !walletAddress) return [];
    const ids = await contract.getRequestIdsByRequester(walletAddress);
    return (ids || []).map((id) => (id?.toNumber ? id.toNumber() : Number(id)));
  }, []);

  const getRequestIdsByProvider = useCallback(async (walletAddress) => {
    const contract = getReadContract(address, ServiceRequestAbi);
    if (!contract || !walletAddress) return [];
    const ids = await contract.getRequestIdsByProvider(walletAddress);
    return (ids || []).map((id) => (id?.toNumber ? id.toNumber() : Number(id)));
  }, []);

  const getServiceContractAddress = useCallback(async () => {
    const contract = getReadContract(address, ServiceRequestAbi);
    if (!contract) return null;
    const addr = await contract.serviceContract();
    return addr ? String(addr).toLowerCase() : null;
  }, []);

  const adminRelease = useCallback(async (requestId) => {
    const contract = getWriteContract(address, ServiceRequestAbi);
    const tx = await contract.adminRelease(requestId);
    await tx.wait();
    return tx;
  }, []);

  const adminRefund = useCallback(async (requestId) => {
    const contract = getWriteContract(address, ServiceRequestAbi);
    const tx = await contract.adminRefund(requestId);
    await tx.wait();
    return tx;
  }, []);

  const openDispute = useCallback(async (requestId) => {
    const contract = getWriteContract(address, ServiceRequestAbi);
    const tx = await contract.openDispute(requestId);
    await tx.wait();
    return tx;
  }, []);

  return {
    contractAddress: address,
    createRequest,
    depositToEscrow,
    acceptRequest,
    declineRequest,
    submitDelivery,
    confirmCompletion,
    getRequest,
    getRequestWithDetails,
    getRequestCount,
    getRequestIdsByRequester,
    getRequestIdsByProvider,
    getServiceContractAddress,
    adminRelease,
    adminRefund,
    openDispute,
  };
}
