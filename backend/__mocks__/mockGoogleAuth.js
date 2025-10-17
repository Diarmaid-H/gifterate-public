import { vi } from "vitest";

export const mockVerifyIdToken = vi.fn().mockResolvedValue({
  getPayload: () => ({ email: "test@example.com" }),
});

export const mockGoogleAuth = {
  OAuth2Client: vi.fn().mockImplementation(() => ({
    verifyIdToken: mockVerifyIdToken,
  })),
};
