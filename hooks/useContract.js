/**
 * Shared hook: generic contract instance (ethers) by address + ABI.
 */
import { useMemo } from 'react';
import { getReadContract, getWriteContract } from '../utils/web3.js';

export function useContract(address, abi) {
  const readContract = useMemo(() => {
    if (!address || !abi) return null;
    return getReadContract(address, abi);
  }, [address, abi]);

  const writeContract = useMemo(() => {
    if (!address || !abi) return null;
    try {
      return getWriteContract(address, abi);
    } catch {
      return null;
    }
  }, [address, abi]);

  return {
    contract: readContract,
    readContract,
    writeContract,
    loading: false,
    error: null,
  };
}
