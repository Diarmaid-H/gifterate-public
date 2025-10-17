import { describe, it, expect, vi, beforeEach, afterAll } from 'vitest';
import mockLogger from '../../../../__mocks__/mockLogger.js';
//import mockPineconeUpsert from '../../../__mocks__/mockPineconeUpsert.js';
import { mockFindAll } from '../../../../__mocks__/mockDb.js';
import { getPineconeIndex, mockPineconeUpsert } from '../../../../__mocks__/mockPineconeConfig.js';

// ✅ Mocks
vi.mock('../../../../utils/logger.js', () => ({
  default: mockLogger,
}));

vi.mock('../../../../utils/Pinecone/pineconeConfig.js', () => ({
  getPineconeIndex,
}));

vi.mock('../../../../models/index.js', async () => {
  const actual = await vi.importActual('../../../../__mocks__/mockDb.js');
  return { getDb: actual.mockDb.getDb };
});

// ✅ Function under test
import { pineconeUpsertProductEmbeddings } from '../../../../utils/Pinecone/pineconeUpsertProductEmbeddings.js';

describe('pineconeUpsertProductEmbeddings', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterAll(() => {
    vi.resetAllMocks();
  });

  it('upserts all products to Pinecone in one batch if < 100', async () => {
    const mockProducts = [
      { ebayId: 'id1', embedding: [0.1, 0.2], title: 'Product 1' },
      { ebayId: 'id2', embedding: [0.3, 0.4], title: 'Product 2' },
    ];

    mockFindAll.mockResolvedValue(mockProducts);

    await pineconeUpsertProductEmbeddings();

    const expected = mockProducts.map(p => ({
      id: p.ebayId,
      values: p.embedding,
      metadata: { title: p.title },
    }));

    expect(mockPineconeUpsert).toHaveBeenCalledTimes(1);
    expect(mockPineconeUpsert).toHaveBeenCalledWith(expected);
    expect(mockLogger.info).toHaveBeenCalledWith(
      `Upserted ${mockProducts.length} product embeddings to Pinecone.`
    );
  });

  it('batches product vectors in chunks of 100', async () => {
    const largeList = Array.from({ length: 250 }, (_, i) => ({
      ebayId: `id${i}`,
      embedding: [i, i + 1],
      title: `Product ${i}`,
    }));

    mockFindAll.mockResolvedValue(largeList);

    await pineconeUpsertProductEmbeddings();

    expect(mockPineconeUpsert).toHaveBeenCalledTimes(3);
    expect(mockPineconeUpsert.mock.calls[0][0]).toHaveLength(100);
    expect(mockPineconeUpsert.mock.calls[1][0]).toHaveLength(100);
    expect(mockPineconeUpsert.mock.calls[2][0]).toHaveLength(50);
    expect(mockLogger.info).toHaveBeenCalledWith(
      `Upserted 250 product embeddings to Pinecone.`
    );
  });
});


// import { describe, it, expect, vi, beforeEach } from 'vitest';
// import mockLogger from '../../../__mocks__/mockLogger.js';
// import mockPineconeUpsert from '../../../__mocks__/mockPineconeUpsert.js';
// import { mockFindAll } from '../../../__mocks__/mockDb.js';

// // ✅ Mock the Pinecone config to return a mock index with upsert
// vi.mock('../../../utils/Pinecone/pineconeConfig.js', () => ({
//   getPineconeIndex: vi.fn().mockResolvedValue({
//     upsert: mockPineconeUpsert
//   })
// }));

// // ✅ Mock DB access
// vi.mock('../../../models/index.js', async () => {
//   const actual = await vi.importActual('../../../__mocks__/mockDb.js');
//   return { getDb: actual.mockDb.getDb };
// });

// // ✅ Mock logger
// vi.mock('../../../utils/logger.js', () => ({
//   default: mockLogger
// }));

// // ✅ Import the actual function under test
// import { pineconeUpsertProductEmbeddings } from '../../../utils/Pinecone/pineconeUpsertProductEmbeddings.js';

// describe('pineconeUpsertProductEmbeddings', () => {
//   beforeEach(() => {
//     vi.clearAllMocks();
//   });

//   it('upserts all products to Pinecone in one batch if < 100', async () => {
//     const mockProducts = [
//       { ebayId: 'id1', embedding: [0.1, 0.2], title: 'Product 1' },
//       { ebayId: 'id2', embedding: [0.3, 0.4], title: 'Product 2' },
//     ];

//     mockFindAll.mockResolvedValue(mockProducts);

//     await pineconeUpsertProductEmbeddings();

//     const expected = mockProducts.map(p => ({
//       id: p.ebayId,
//       values: p.embedding,
//       metadata: { title: p.title },
//     }));

//     expect(mockPineconeUpsert).toHaveBeenCalledTimes(1);
//     expect(mockPineconeUpsert).toHaveBeenCalledWith(expected);
//     expect(mockLogger.info).toHaveBeenCalledWith(
//       `Upserted ${mockProducts.length} product embeddings to Pinecone.`
//     );
//   });

//   it('batches product vectors in chunks of 100', async () => {
//     const largeList = Array.from({ length: 250 }, (_, i) => ({
//       ebayId: `id${i}`,
//       embedding: [i, i + 1],
//       title: `Product ${i}`,
//     }));

//     mockFindAll.mockResolvedValue(largeList);

//     await pineconeUpsertProductEmbeddings();

//     expect(mockPineconeUpsert).toHaveBeenCalledTimes(3);
//     expect(mockPineconeUpsert.mock.calls[0][0]).toHaveLength(100);
//     expect(mockPineconeUpsert.mock.calls[1][0]).toHaveLength(100);
//     expect(mockPineconeUpsert.mock.calls[2][0]).toHaveLength(50);
//     expect(mockLogger.info).toHaveBeenCalledWith(
//       `Upserted 250 product embeddings to Pinecone.`
//     );
//   });
// });
