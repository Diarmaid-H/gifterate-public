import { describe, it, expect, vi, beforeEach } from 'vitest';
import mockLogger from '../../../../__mocks__/mockLogger.js';
import { getPineconeIndex, mockPineconeQuery } from '../../../../__mocks__/mockPineconeConfig.js';
//import { mockQuery } from '../../../__mocks__/mockPineconeIndex.js';

// Mocks must come before module import
vi.mock('../../../../utils/logger.js', () => ({
  default: mockLogger,
}));

vi.mock('../../../../utils/Pinecone/pineconeConfig.js', () => ({
  getPineconeIndex,
}));

import pineconeQueryProducts from '../../../../utils/Pinecone/pineconeQueryProducts.js';

describe('pineconeQueryProducts', () => {
  const embedding = Array(10).fill(0.5); // sample embedding vector

  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(Math, 'random').mockReturnValue(0.5); // stable noise
  });

  it('returns formatted results with valid matches', async () => {
    mockPineconeQuery.mockResolvedValue({
      matches: [
        { id: 'id1', score: 0.95, metadata: { gender: 'Unisex' } },
        { id: 'id2', score: 0.88, metadata: { gender: 'Male' } },
      ],
    });

    const result = await pineconeQueryProducts(embedding, 'Male');

    expect(getPineconeIndex).toHaveBeenCalled();
    expect(result).toEqual([
      { externalId: 'id1', score: 0.95, title: undefined },
      { externalId: 'id2', score: 0.88, title: undefined },
    ]);
  });

  it('filters out incorrect gender matches', async () => {
    mockPineconeQuery.mockResolvedValue({
      matches: [
        { id: 'id3', score: 0.9, metadata: { gender: 'Female' } }, // should be excluded
        { id: 'id4', score: 0.8, metadata: { gender: 'Male' } },
      ],
    });

    const result = await pineconeQueryProducts(embedding, 'Male');

    expect(result).toEqual([{ externalId: 'id4', score: 0.8, title: undefined }]);
  });

  it('returns empty array and logs a warning if no matches returned', async () => {
    mockPineconeQuery.mockResolvedValue({ matches: [] });

    const result = await pineconeQueryProducts(embedding, 'Female');

    expect(mockLogger.warn).toHaveBeenCalledWith("No matches returned from Pinecone.");
    expect(result).toEqual([]);
  });

  it('returns empty array and logs an error on failure', async () => {
    mockPineconeQuery.mockRejectedValue(new Error("Query failed"));

    const result = await pineconeQueryProducts(embedding, 'Female');

    expect(mockLogger.error).toHaveBeenCalledWith("Error querying Pinecone:", expect.any(Error));
    expect(result).toEqual([]);
  });

  it('returns results without gender filter if gender is undefined', async () => {
    mockPineconeQuery.mockResolvedValue({
      matches: [
        { id: 'id5', score: 0.99, metadata: { gender: 'Other' } },
      ],
    });

    const result = await pineconeQueryProducts(embedding, undefined);
    expect(result).toEqual([{ externalId: 'id5', score: 0.99, title: undefined }]);
  });
});
