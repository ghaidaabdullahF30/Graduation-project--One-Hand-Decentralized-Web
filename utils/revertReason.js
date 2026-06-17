import { ethers } from 'ethers';

/** Selector for Solidity Error(string) used by require("message") */
const ERROR_STRING_SELECTOR = '0x08c379a0';

/**
 * Extract a human-readable revert reason from an ethers contract error.
 * Handles err.reason, Error(string) in err.data, and common prefixes.
 * @param {Error} err
 * @returns {string}
 */
function extractData(err) {
  let data = err?.data ?? err?.error?.data ?? err?.transaction?.data;
  const nested = err?.error?.error?.data ?? err?.error?.data;
  if (nested) data = data ?? nested;
  if (data && typeof data === 'object' && typeof data.data === 'string') data = data.data;
  return typeof data === 'string' ? data : null;
}

export function getRevertReason(err) {
  if (!err) return '';
  const msg = err.reason || err.message || '';
  const data = extractData(err);
  if (data && data.startsWith(ERROR_STRING_SELECTOR)) {
    try {
      const encoded = data.slice(ERROR_STRING_SELECTOR.length);
      const decoded = ethers.utils.defaultAbiCoder.decode(['string'], '0x' + encoded);
      if (decoded?.[0]) return decoded[0];
    } catch (_) {}
  }
  if (msg && !msg.includes('without a reason') && !msg.includes('revert')) return msg;
  if ((msg.includes('without a reason') || msg.includes('revert')) && data) {
    try {
      const raw = data.startsWith('0x') ? data.slice(2) : data;
      if (raw.length >= 8 && raw.startsWith('08c379a0')) {
        const decoded = ethers.utils.defaultAbiCoder.decode(['string'], '0x' + raw.slice(8));
        if (decoded?.[0]) return decoded[0];
      }
    } catch (_) {}
  }
  if (msg.includes("couldn't infer the reason") || (msg.includes('revert') && (!data || data === '0x'))) {
    return (
      'Transaction reverted on-chain. Redeploy so revert reasons are visible: run "npm run deploy" in the blockchain folder, ' +
      'then set VITE_SERVICE_CONTRACT_ADDRESS and VITE_SERVICE_REQUEST_CONTRACT_ADDRESS in frontend .env from that same output. ' +
      'Restart the frontend and try again.'
    );
  }
  return msg || 'Transaction reverted';
}
