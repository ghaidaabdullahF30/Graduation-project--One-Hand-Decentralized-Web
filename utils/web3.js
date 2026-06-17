import { ethers } from 'ethers';

function getEthereum() {
  if (typeof window === 'undefined') return null;
  return window.ethereum ?? null;
}

export function getBrowserProvider() {
  const ethereum = getEthereum();
  if (!ethereum) return null;
  return new ethers.providers.Web3Provider(ethereum);
}

export function getSigner() {
  const provider = getBrowserProvider();
  if (!provider) return null;
  return provider.getSigner();
}

export function getReadContract(address, abi) {
  if (!address) return null;
  const provider = getBrowserProvider();
  if (!provider) return null;
  return new ethers.Contract(address, abi, provider);
}

export function getWriteContract(address, abi) {
  if (!address) throw new Error('Contract address is not configured');
  const signer = getSigner();
  if (!signer) throw new Error('Wallet provider not available');
  return new ethers.Contract(address, abi, signer);
}
