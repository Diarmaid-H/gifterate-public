import { vi } from 'vitest';

export const mockIndex = { name: "mock-index" };

// export const mockPineconeConstructor = vi.fn().mockImplementation(() => ({
//   index: vi.fn(() => mockIndex),
// }));
export const mockPineconeConstructor = vi.fn().mockImplementation(() => ({
  index: vi.fn((name) => {
    console.log("PINECONE INDEX CALLED WITH:", name);
    if (!name) throw new Error("Missing Pinecone Index Name");
    return mockIndex;
  }),
}));

export { mockPineconeConstructor as Pinecone };
