/**
 * Rating contract ABI (front-end subset).
 * submitRating, getRating, getRatingIdForRequest, getRatingIdsForService, getRatingCountForService.
 */
export const RatingAbi = [
  {
    inputs: [
      { internalType: 'uint256', name: 'serviceId', type: 'uint256' },
      { internalType: 'uint256', name: 'requestId', type: 'uint256' },
      { internalType: 'uint8', name: 'rating', type: 'uint8' },
      { internalType: 'string', name: 'comment', type: 'string' },
    ],
    name: 'submitRating',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'uint256', name: 'ratingId', type: 'uint256' }],
    name: 'getRating',
    outputs: [
      {
        components: [
          { internalType: 'uint256', name: 'ratingId', type: 'uint256' },
          { internalType: 'address', name: 'rater', type: 'address' },
          { internalType: 'uint256', name: 'serviceId', type: 'uint256' },
          { internalType: 'uint256', name: 'requestId', type: 'uint256' },
          { internalType: 'uint8', name: 'rating', type: 'uint8' },
          { internalType: 'string', name: 'comment', type: 'string' },
          { internalType: 'uint256', name: 'createdAt', type: 'uint256' },
        ],
        internalType: 'struct Rating.RatingData',
        name: '',
        type: 'tuple',
      },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'uint256', name: 'requestId', type: 'uint256' }],
    name: 'getRatingIdForRequest',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'uint256', name: 'serviceId', type: 'uint256' }],
    name: 'getRatingIdsForService',
    outputs: [{ internalType: 'uint256[]', name: '', type: 'uint256[]' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'uint256', name: 'serviceId', type: 'uint256' }],
    name: 'getRatingCountForService',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
];
