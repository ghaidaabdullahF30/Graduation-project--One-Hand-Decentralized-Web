import { useEffect, useState, useCallback } from 'react';
import { useRatingContract } from './useRatingContract.js';

/**
 * Load ratings for a service: list, average, and count.
 * Used by RatingDisplay on service detail page.
 */
export function useServiceRatings(serviceId) {
  const { getRatingIdsForService, getRating } = useRatingContract();
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    if (serviceId == null || serviceId === 0) {
      setRatings([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const ids = await getRatingIdsForService(serviceId);
      const list = [];
      for (const id of ids) {
        const r = await getRating(id);
        if (r) list.push(r);
      }
      setRatings(list);
    } catch (err) {
      console.error('useServiceRatings', err);
      setError(err.message || 'Failed to load ratings.');
      setRatings([]);
    } finally {
      setLoading(false);
    }
  }, [serviceId, getRatingIdsForService, getRating]);

  useEffect(() => {
    load();
  }, [load]);

  const average = ratings.length > 0
    ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length
    : 0;
  const count = ratings.length;

  return { ratings, average, count, loading, error, refetch: load };
}
