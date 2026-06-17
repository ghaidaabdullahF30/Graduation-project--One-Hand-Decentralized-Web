import { useEffect, useState, useCallback } from 'react';
import { useServiceRequestContract } from './useServiceRequestContract.js';
import { useServiceContract } from '../../services/hooks/useServiceContract.js';
import { ServiceRequest } from '../../../models/ServiceRequest.js';
import { Service } from '../../../models/Service.js';

/**
 * Load requests for a wallet as requester or provider, with service details.
 * @param {'requester' | 'provider'} role
 * @param {string} walletAddress
 */
export function useRequestsList(role, walletAddress) {
  const { getRequestIdsByRequester, getRequestIdsByProvider, getRequest } = useServiceRequestContract();
  const { getServiceById } = useServiceContract();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    if (!walletAddress) {
      setRequests([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const ids =
        role === 'requester'
          ? await getRequestIdsByRequester(walletAddress)
          : await getRequestIdsByProvider(walletAddress);
      const list = [];
      for (const requestId of ids) {
        const raw = await getRequest(requestId);
        if (!raw || !raw.requester) continue;
        const req = ServiceRequest.fromContract(raw);
        let serviceSummary = null;
        try {
          const sRaw = await getServiceById(req.serviceId);
          if (sRaw?.provider) {
            const s = Service.fromContract(sRaw);
            serviceSummary = { title: s.title, price: s.price };
          }
        } catch (_) {}
        list.push({ request: req, serviceSummary });
      }
      list.reverse();
      setRequests(list);
    } catch (err) {
      console.error('useRequestsList', err);
      setError(err.message || 'Failed to load requests.');
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }, [role, walletAddress, getRequestIdsByRequester, getRequestIdsByProvider, getRequest, getServiceById]);

  useEffect(() => {
    load();
  }, [load]);

  return { requests, loading, error, refresh: load };
}
