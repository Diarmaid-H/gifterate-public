import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mockPineconeConstructor, mockIndex } from '../../../../__mocks__/mockPineconeModule.js';

vi.mock('@pinecone-database/pinecone', () => ({
  Pinecone: mockPineconeConstructor
}));

// Clear module cache so we re-import fresh instance each test
const importFreshPineconeConfig = async () => {
  vi.resetModules(); // Ensures pineconeClient and index are re-evaluated
  const module = await import('../../../../utils/Pinecone/pineconeConfig.js');
  return module.getPineconeIndex;
};

describe('getPineconeIndex', () => {
  const mockEnv = {
    PINECONE_API_KEY: 'test-api-key',
    PINECONE_INDEX_NAME: 'test-index',
  };

  beforeEach(() => {
    vi.clearAllMocks();
    process.env = { ...mockEnv };
  });

  it('initializes Pinecone client and index on first call', async () => {
    const getPineconeIndex = await importFreshPineconeConfig();
    const result = await getPineconeIndex();

    expect(mockPineconeConstructor).toHaveBeenCalledWith({
      apiKey: mockEnv.PINECONE_API_KEY,
    });
    expect(result).toBe(mockIndex);
  });

  it('reuses the same Pinecone client and index on subsequent calls', async () => {
    const getPineconeIndex = await importFreshPineconeConfig();
    const result1 = await getPineconeIndex();
    const result2 = await getPineconeIndex();

    expect(result1).toBe(mockIndex);
    expect(result2).toBe(mockIndex);
    expect(mockPineconeConstructor).toHaveBeenCalledTimes(1);
  });

  // it('throws if PINECONE_INDEX_NAME is missing', async () => {
  //   delete process.env.PINECONE_INDEX_NAME;
    
  //   vi.resetModules();
  //   vi.clearAllMocks();

  //   const module = await import('../../../../utils/Pinecone/pineconeConfig.js');
  //   const getPineconeIndex = module.getPineconeIndex;

  //   await expect(getPineconeIndex()).rejects.toThrow("Missing Pinecone Index Name");
  // });

});
