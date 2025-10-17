// __mocks__/mockPineconeConfig.js
import { vi } from 'vitest';

// Individual function mocks
export const mockPineconeFetch = vi.fn();
export const mockPineconeUpsert = vi.fn();
export const mockPineconeQuery = vi.fn();

// Unified mock index
export const mockPineconeIndex = {
  fetch: mockPineconeFetch,
  upsert: mockPineconeUpsert,
  query: mockPineconeQuery,
  name: 'mock-index',
};

// Mocked getPineconeIndex function
export const getPineconeIndex = vi.fn().mockResolvedValue(mockPineconeIndex);


// __mocks__/mockPineconeConfig.js
// import { vi } from 'vitest';
// import { mockQuery } from './mockPineconeIndex.js';
// import mockPineconeUpsert from './mockPineconeUpsert.js';
// import { mockPineconeFetch } from './mockPineconeFetch.js';

// export const mockPineconeIndex = {
//   query: mockQuery,
//   fetch: mockPineconeFetch,
//   upsert: mockPineconeUpsert,
//   name: 'mock-index',
// };

// export const getPineconeIndex = vi.fn().mockResolvedValue(mockPineconeIndex);

