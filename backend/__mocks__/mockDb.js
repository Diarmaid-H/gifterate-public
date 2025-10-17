// __mocks__/mockDb.js
export const mockFindOne = vi.fn();
export const mockCreate = vi.fn();
export const mockUpdate = vi.fn();

export const mockFindAll = vi.fn();
export const mockFindByPk = vi.fn();
export const mockUpsert = vi.fn();

export const mockDb = {
  getDb: async () => ({
    User: {
      findOne: mockFindOne,
      create: mockCreate,
      update: mockUpdate,
    },
    Product: {
      findAll: mockFindAll,
      findByPk: mockFindByPk,
      upsert: mockUpsert,
    },
  }),
};
