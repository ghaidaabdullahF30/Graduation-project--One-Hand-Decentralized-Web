import { useEffect, useState, useCallback } from 'react';
import { ethers } from 'ethers';
import { CONTRACT_ADDRESSES } from '../../../config/constants.js';
import { ServiceAbi } from '../../../config/abis/ServiceAbi.js';
import { UserAbi } from '../../../config/abis/UserAbi.js';
import { Service } from '../../../models/Service.js';

const serviceAddress = CONTRACT_ADDRESSES.Service;
const userAddress = CONTRACT_ADDRESSES.User;

function getProvider() {
  if (typeof window === 'undefined' || !window.ethereum) return null;
  return new ethers.providers.Web3Provider(window.ethereum);
}

/** Fetch provider display names from User contract for given addresses. */
async function fetchProviderNames(provider, addresses) {
  const unique = [...new Set(addresses.filter((a) => a && a !== ethers.constants.AddressZero))];
  if (unique.length === 0 || !userAddress) return {};
  const userContract = new ethers.Contract(userAddress, UserAbi, provider);
  const map = {};
  await Promise.all(
    unique.map(async (addr) => {
        try {
          const profile = await userContract.getProfile(addr);
          map[addr.toLowerCase()] = (profile && profile.name) ? String(profile.name).trim() : '';
        } catch {
          map[addr.toLowerCase()] = '';
        }
      })
  );
  return map;
}

export function useServicesList() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchServices = useCallback(async () => {
    if (!serviceAddress) {
      setServices([]);
      setLoading(false);
      setError(null);
      return;
    }
    const provider = getProvider();
    if (!provider) {
      setServices([]);
      setLoading(false);
      setError('Wallet provider not available');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const contract = new ethers.Contract(serviceAddress, ServiceAbi, provider);
      const count = await contract.getServiceCount();
      const total = Number(count);
      const items = [];

      for (let i = 1; i <= total; i += 1) {
        const raw = await contract.getService(i);
        if (!raw.provider || raw.provider === ethers.constants.AddressZero) continue;
        const model = Service.fromContract(raw);
        if (!model.isActiveService()) continue;
        const hidden = await contract.isServiceHidden(i);
        if (hidden) continue;
        items.push(model);
      }

      const providerAddresses = items.map((s) => s.walletAddress);
      const nameMap = await fetchProviderNames(provider, providerAddresses);
      items.forEach((s) => {
        s.providerName = nameMap[(s.walletAddress || '').toLowerCase()] || '';
      });

      setServices(items);
    } catch (err) {
      console.error('useServicesList error', err);
      setError(err.message || 'Failed to load services');
      setServices([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  return { services, loading, error, refetch: fetchServices };
}

