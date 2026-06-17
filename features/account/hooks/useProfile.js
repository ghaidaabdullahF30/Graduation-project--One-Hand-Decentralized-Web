import { useCallback, useEffect, useMemo, useState } from 'react';
import { ethers } from 'ethers';
import { useWalletContext } from '../../../context/WalletContext.jsx';
import { useUserContract } from './useUserContract.js';
import { CONTRACT_ADDRESSES } from '../../../config/constants.js';
import { ServiceAbi } from '../../../config/abis/ServiceAbi.js';
import { ServiceRequestAbi } from '../../../config/abis/ServiceRequestAbi.js';

const profileStorageKey = (walletAddress) => `onehand:profile:${String(walletAddress || '').toLowerCase()}`;

function readLocalProfile(walletAddress) {
  if (!walletAddress || typeof window === 'undefined') return { email: '', avatarUrl: '' };
  try {
    const raw = window.localStorage.getItem(profileStorageKey(walletAddress));
    if (!raw) return { email: '', avatarUrl: '' };
    const parsed = JSON.parse(raw);
    return {
      email: String(parsed?.email || ''),
      avatarUrl: String(parsed?.avatarUrl || ''),
    };
  } catch {
    return { email: '', avatarUrl: '' };
  }
}

function writeLocalProfile(walletAddress, partial) {
  if (!walletAddress || typeof window === 'undefined') return;
  const prev = readLocalProfile(walletAddress);
  const next = { ...prev, ...partial };
  window.localStorage.setItem(profileStorageKey(walletAddress), JSON.stringify(next));
}

/**
 * Profile feature hook: reads and updates on-chain user profile.
 */
export function useProfile() {
  const { address: walletAddress } = useWalletContext();
  const {
    onChainProfile,
    loading: contractLoading,
    error: contractError,
    isRegisteredOnChain,
    registerOnChain,
    updateProfileOnChain,
    refetch,
  } = useUserContract(walletAddress || null);

  const [saving, setSaving] = useState(false);
  const [servicesCount, setServicesCount] = useState(0);
  const [requestsCount, setRequestsCount] = useState(0);
  const [activityLoading, setActivityLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadActivityCounts() {
      if (!walletAddress || typeof window === 'undefined' || !window.ethereum) {
        if (!cancelled) {
          setServicesCount(0);
          setRequestsCount(0);
          setActivityLoading(false);
        }
        return;
      }

      setActivityLoading(true);
      try {
        const provider = new ethers.providers.Web3Provider(window.ethereum);

        const nextTasks = [];

        if (CONTRACT_ADDRESSES.Service) {
          nextTasks.push(
            (async () => {
              const serviceContract = new ethers.Contract(CONTRACT_ADDRESSES.Service, ServiceAbi, provider);
              const total = Number(await serviceContract.getServiceCount());
              let owned = 0;
              for (let i = 1; i <= total; i += 1) {
                const raw = await serviceContract.getService(i);
                if (!raw?.provider) continue;
                if (String(raw.provider).toLowerCase() === walletAddress.toLowerCase()) {
                  owned += 1;
                }
              }
              return { type: 'services', value: owned };
            })()
          );
        }

        if (CONTRACT_ADDRESSES.ServiceRequest) {
          nextTasks.push(
            (async () => {
              const requestContract = new ethers.Contract(CONTRACT_ADDRESSES.ServiceRequest, ServiceRequestAbi, provider);
              const ids = await requestContract.getRequestIdsByRequester(walletAddress);
              return { type: 'requests', value: (ids || []).length };
            })()
          );
        }

        const results = await Promise.all(nextTasks);
        if (cancelled) return;
        for (const item of results) {
          if (item.type === 'services') setServicesCount(item.value);
          if (item.type === 'requests') setRequestsCount(item.value);
        }
      } catch {
        if (!cancelled) {
          setServicesCount(0);
          setRequestsCount(0);
        }
      } finally {
        if (!cancelled) setActivityLoading(false);
      }
    }

    loadActivityCounts();
    return () => {
      cancelled = true;
    };
  }, [walletAddress]);

  const profile = useMemo(
    () => ({
      ...readLocalProfile(walletAddress),
      displayName: onChainProfile?.name || '—',
      bio: onChainProfile?.bio ?? '',
      walletAddress: walletAddress ?? '',
      isRegisteredOnChain,
    }),
    [onChainProfile, walletAddress, isRegisteredOnChain]
  );

  const saveProfile = useCallback(
    async (name, bio, avatarUrl) => {
      setSaving(true);
      try {
        if (walletAddress) {
          writeLocalProfile(walletAddress, { avatarUrl: avatarUrl || '' });
        }
        if (walletAddress) {
          if (!isRegisteredOnChain) {
            await registerOnChain(name, bio);
          } else {
            await updateProfileOnChain(name, bio);
          }
        }
      } finally {
        setSaving(false);
      }
    },
    [
      walletAddress,
      isRegisteredOnChain,
      registerOnChain,
      updateProfileOnChain,
    ]
  );

  return {
    profile,
    error: contractError,
    loading: contractLoading,
    activityLoading,
    servicesCount,
    requestsCount,
    saving,
    saveProfile,
    refetch,
    isRegisteredOnChain,
  };
}
