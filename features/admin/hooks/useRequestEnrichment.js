import { useEffect, useState } from 'react';
import { Service } from '../../../models/Service.js';
import { User } from '../../../models/User.js';

/** Ethers may return struct as array; normalize to object for User.fromContract. */
function toProfile(raw) {
  if (!raw) return {};
  if (typeof raw === 'object' && raw.length >= 6) {
    return { userId: raw[0], walletAddress: raw[1], name: raw[2], bio: raw[3], isVerified: raw[4], createdAt: raw[5] };
  }
  return raw;
}

function parse(raw) {
  if (!raw) return null;
  console.log('raw', raw);
  const req = raw.request ?? raw[0];
  const svc = raw.service ?? raw[1];
  const reqP = raw.requesterProfile ?? raw[2];
  const provP = raw.providerProfile ?? raw[3];
  if (!req?.requester || req.requester === '0x0000000000000000000000000000000000000000') return null;
  return {
    service: svc ? Service.fromContract(svc) : null,
    requesterUser: reqP ? User.fromContract(toProfile(reqP)) : null,
    providerUser: provP ? User.fromContract(toProfile(provP)) : null,
  };
}


export function useRequestEnrichment(request, getRequestWithDetails) {
  const [service, setService] = useState(null);
  const [requesterUser, setRequesterUser] = useState(null);
  const [providerUser, setProviderUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const requestId = request?.requestId;

  useEffect(() => {
    if (!request || requestId == null || !getRequestWithDetails) {
      setService(null);
      setRequesterUser(null);
      setProviderUser(null);
      setLoading(false);
      setError(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    setService(null);
    setRequesterUser(null);
    setProviderUser(null);
    getRequestWithDetails(requestId)
      .then((raw) => {
        if (cancelled) return;
        const data = parse(raw);
        if (data) {
          setService(data.service);
          setRequesterUser(data.requesterUser);
          setProviderUser(data.providerUser);
        }
      })
      .catch((e) => {
        if (!cancelled) setError(e.message || 'Failed to load details.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [requestId, getRequestWithDetails]);

  return { service, requesterUser, providerUser, loading, error };
}
