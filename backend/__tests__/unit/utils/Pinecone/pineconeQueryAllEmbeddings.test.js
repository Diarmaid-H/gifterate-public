import { describe, it, expect, vi, beforeEach } from 'vitest';
import mockLogger from '../../../../__mocks__/mockLogger.js';
import mockPineconeQueryProducts from '../../../../__mocks__/mockPineconeQueryProducts.js';

// Must come before importing the module
vi.mock('../../../../utils/logger.js', () => ({
  default: mockLogger,
}));

vi.mock('../../../../utils/Pinecone/pineconeQueryProducts.js', () => ({
  default: mockPineconeQueryProducts,
}));

import pineconeQueryAllEmbeddings from '../../../../utils/Pinecone/pineconeQueryAllEmbeddings.js';

describe('pineconeQueryAllEmbeddings', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const ideaEmbeddings = [
    { idea: 'Cool Mug', embedding: [0.1, 0.2, 0.3] },
    { idea: 'Stylish Lamp', embedding: [0.4, 0.5, 0.6] },
  ];

  it('returns unique eBay IDs from successful queries', async () => {
    mockPineconeQueryProducts
      .mockResolvedValueOnce([
        { externalId: '111', score: 0.9 },
        { externalId: '222', score: 0.88 },
      ])
      .mockResolvedValueOnce([
        { externalId: '222', score: 0.91 }, // duplicate
        { externalId: '333', score: 0.89 },
      ]);

    const result = await pineconeQueryAllEmbeddings(ideaEmbeddings, 'female');

    expect(result).toEqual(
      expect.arrayContaining([
        { externalId: '111', score: 0.9 },
        { externalId: '222', score: 0.88 },
        { externalId: '333', score: 0.89 },
      ])
    );
    expect(new Set(result).size).toBe(3); // ensure no duplicates
    expect(mockLogger.warn).not.toHaveBeenCalled();
  });

  it('logs a warning if no results found for an idea', async () => {
    mockPineconeQueryProducts.mockResolvedValue([]);

    const result = await pineconeQueryAllEmbeddings(ideaEmbeddings, 'male');

    expect(result).toEqual([]);
    expect(mockLogger.warn).toHaveBeenCalledTimes(2);
    expect(mockLogger.warn).toHaveBeenCalledWith('No results for idea: "Cool Mug"');
  });

  it('limits the final results to 300 unique eBay IDs', async () => {
    const largeResults = Array.from({ length: 350 }, (_, i) => ({
      externalId: `item-${i}`,
      score: Math.random(),
    }));

    mockPineconeQueryProducts.mockResolvedValue(largeResults);

    const result = await pineconeQueryAllEmbeddings(
      [{ idea: 'Gift', embedding: [0.1, 0.2, 0.3] }],
      'any'
    );

    expect(result.length).toBe(300);
  });

  it('preserves the first occurrence of duplicate ebayIds', async () => {
    mockPineconeQueryProducts.mockResolvedValue([
      { externalId: 'x1' },
      { externalId: 'x2' },
      { externalId: 'x1' }, // duplicate
    ]);

    const result = await pineconeQueryAllEmbeddings(
      [{ idea: 'Something', embedding: [] }],
      'any'
    );

    // expect(result).toEqual(['x1', 'x2']);
    expect(result).toEqual(
      expect.arrayContaining([
        { externalId: 'x1' },
        { externalId: 'x2' },
      ])
    );
    expect(new Set(result).size).toBe(2); // ensure no duplicates
  });
});
