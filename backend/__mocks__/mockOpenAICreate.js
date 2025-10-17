import { vi } from "vitest";

export const mockCreate = vi.fn();

const OpenAI = vi.fn().mockImplementation(() => ({
  chat: {
    completions: {
      create: mockCreate,
    },
  },
}));

export default OpenAI;
