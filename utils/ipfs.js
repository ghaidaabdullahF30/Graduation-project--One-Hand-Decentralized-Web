/**
 * IPFS upload via Pinata. Uploads a file and returns the public gateway URL.
 * Requires VITE_PINATA_JWT and VITE_PINATA_GATEWAY in .env.
 */

const PINATA_PIN_URL = 'https://api.pinata.cloud/pinning/pinFileToIPFS';

function normalizeGatewayBase(rawGateway) {
  let g = String(rawGateway || '').trim();
  if (!g) return 'https://gateway.pinata.cloud/ipfs/';

  // If user pasted only the host (common with Pinata dedicated gateways), add scheme.
  if (!/^https?:\/\//i.test(g)) g = `https://${g}`;

  // Pinata gateways typically serve content under /ipfs/<CID>
  const needsIpfsPath =
    /pinata\.cloud/i.test(g) || /mypinata\.cloud/i.test(g);
  if (needsIpfsPath && !/\/ipfs(\/|$)/i.test(g)) {
    g = g.replace(/\/+$/, '');
    g = `${g}/ipfs/`;
  }

  // Normalize trailing slash.
  if (!g.endsWith('/')) g = `${g}/`;
  // Normalize ".../ipfs" -> ".../ipfs/"
  g = g.replace(/\/ipfs\/?$/i, '/ipfs/');
  return g;
}

/**
 * Upload a file to IPFS via Pinata; returns the gateway URL and CID (hash).
 * @param {File} file - File to upload (e.g. image from input)
 * @param {number} [timeoutMs] - Request timeout
 * @returns {Promise<{ url: string, cid: string }>} - Full URL and IPFS CID (hash) for on-chain storage
 */
export async function uploadFileToIpfs(file, timeoutMs = 15000) {
  const jwt = import.meta.env.VITE_PINATA_JWT;
  const gateway = normalizeGatewayBase(import.meta.env.VITE_PINATA_GATEWAY);

  if (!jwt || !jwt.trim()) {
    throw new Error('IPFS upload is not configured. Add VITE_PINATA_JWT to your .env.');
  }

  const form = new FormData();
  form.append('file', file);

  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(PINATA_PIN_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${jwt}`,
      },
      body: form,
      signal: controller.signal,
    });
    clearTimeout(id);

    if (!res.ok) {
      const errBody = await res.text();
      throw new Error(res.status === 401 ? 'Invalid IPFS credentials.' : errBody || `Upload failed (${res.status}).`);
    }

    const data = await res.json();
    const cid = data.IpfsHash || data.ipfsHash;
    if (!cid) throw new Error('No IPFS hash in response.');

    const url = `${gateway}${cid}`;
    return { url, cid };
  } catch (err) {
    clearTimeout(id);
    if (err.name === 'AbortError') throw new Error('Upload timed out.');
    throw err;
  }
}

/**
 * Extract IPFS CID from a gateway URL, raw CID, or stored "filename|CID" value.
 * @param {string} urlOrCid - Full gateway URL, CID, or "originalname.ext|CID"
 * @returns {string} - The CID (hash)
 */
export function getCidFromIpfsUrl(urlOrCid) {
  let s = String(urlOrCid || '').trim();
  if (!s) return '';
  // Stored format for delivery: "filename.ext|CID" — use part after last |
  if (s.includes('|')) {
    s = s.split('|').pop().trim();
    if (!s) return '';
  }
  // Already looks like a CID (Qm... or bafy...)
  if (/^Qm[a-zA-Z0-9]+$/.test(s) || /^bafy[a-zA-Z0-9]+$/.test(s)) return s;
  const match = s.match(/\/ipfs\/([a-zA-Z0-9]+)/);
  return match ? match[1] : s;
}

/**
 * Parse stored delivery value: "filename.ext|CID" or plain CID.
 * Used to get filename for download and CID for URL.
 * @param {string} stored - Value from contract (deliveryIpfsHash)
 * @returns {{ cid: string, filename: string }}
 */
export function getDeliveryInfo(stored) {
  const s = String(stored || '').trim();
  if (!s) return { cid: '', filename: '' };
  if (s.includes('|')) {
    const idx = s.lastIndexOf('|');
    const filename = s.slice(0, idx).trim();
    const cid = getCidFromIpfsUrl(s);
    return { cid, filename };
  }
  return { cid: getCidFromIpfsUrl(s), filename: '' };
}

/**
 * Build the gateway URL for an IPFS CID (for viewing or downloading content).
 * @param {string} urlOrCid - CID (e.g. Qm...) or full gateway URL
 * @returns {string} - Full URL to open in browser
 */
export function getIpfsUrlForCid(urlOrCid) {
  const cid = getCidFromIpfsUrl(urlOrCid);
  if (!cid) return '';
  const gateway = normalizeGatewayBase(import.meta.env.VITE_PINATA_GATEWAY);
  return `${gateway}${cid}`;
}
