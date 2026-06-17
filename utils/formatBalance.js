/**
 * Format ETH balance for display (fixed decimals, no trailing zeros).
 * @param {string|number} value - Balance from formatEther or number
 * @param {number} [maxDecimals=4]
 * @returns {string}
 */
export function formatEthBalance(value, maxDecimals = 4) {
  if (value == null || value === '') return '—';
  const n = typeof value === 'number' ? value : parseFloat(value);
  if (Number.isNaN(n)) return '—';
  if (n === 0) return '0';
  const fixed = n.toFixed(maxDecimals);
  return fixed.replace(/\.?0+$/, '');
}
