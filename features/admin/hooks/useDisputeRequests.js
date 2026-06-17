import { useEffect, useState } from 'react';
import { useServiceRequestContract } from '../../requests/hooks/useServiceRequestContract.js';
import { ServiceRequest } from '../../../models/ServiceRequest.js';
import { RequestStatus } from '../../../models/enums.js';

/**
 * Load all requests that an admin can resolve (Accepted, In progress, Delivered, Disputed),
 * grouped by status for the DisputePage UI.
 */
export function useDisputeRequests() {
  const { getRequest, getRequestCount } = useServiceRequestContract();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [requestsByStatus, setRequestsByStatus] = useState({
    [RequestStatus.ACCEPTED]: [],
    [RequestStatus.IN_PROGRESS]: [],
    [RequestStatus.DELIVERED]: [],
    [RequestStatus.DISPUTED]: [],
  });

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!getRequestCount || !getRequest) {
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      const buckets = {
        [RequestStatus.ACCEPTED]: [],
        [RequestStatus.IN_PROGRESS]: [],
        [RequestStatus.DELIVERED]: [],
        [RequestStatus.DISPUTED]: [],
      };
      try {
        const count = await getRequestCount();
        const n = count?.toNumber ? count.toNumber() : Number(count ?? 0);
        for (let i = 1; i <= n; i += 1) {
          if (cancelled) return;
          const raw = await getRequest(i);
          if (!raw || !raw.requester || raw.requester === '0x0000000000000000000000000000000000000000') {
            // Skip empty slots.
            // eslint-disable-next-line no-continue
            continue;
          }
          const wrapped = ServiceRequest.fromContract(raw);
          if (wrapped.status in buckets) {
            buckets[wrapped.status].push(wrapped);
          }
        }
        if (!cancelled) {
          setRequestsByStatus(buckets);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e.message || 'Failed to load requests.');
          setRequestsByStatus({
            [RequestStatus.ACCEPTED]: [],
            [RequestStatus.IN_PROGRESS]: [],
            [RequestStatus.DELIVERED]: [],
            [RequestStatus.DISPUTED]: [],
          });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [getRequest, getRequestCount]);

  return {
    loading,
    error,
    requestsByStatus,
  };
}

