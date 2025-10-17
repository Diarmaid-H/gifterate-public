import { describe, it, expect, vi, beforeEach } from "vitest";
import axios from "axios";
import sendPromptToChatGPT from "../../../../utils/OpenAI/sendPromptToChatGPT.js";
import logger from "../../../../utils/logger.js";

// Mock axios
vi.mock("axios");

// Mock logger
vi.mock("../../../../utils/logger.js", () => ({
  default: {
    info: vi.fn(),
    error: vi.fn(),
  },
}));

describe("sendPromptToChatGPT", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns parsed gift ideas from OpenAI response", async () => {
    const mockPrompt = "Give me 3 gift ideas for a tech enthusiast.";
    const mockResponse = {
      data: {
        choices: [
          {
            message: {
              content: `1. Smartwatch\n2. Wireless Charging Dock\n3. Noise Cancelling Headphones`
            }
          }
        ]
      }
    };

    axios.post.mockResolvedValue(mockResponse);

    const result = await sendPromptToChatGPT(mockPrompt);

    expect(result).toEqual([
      "Smartwatch",
      "Wireless Charging Dock",
      "Noise Cancelling Headphones"
    ]);

    expect(axios.post).toHaveBeenCalledWith(
      "https://api.openai.com/v1/chat/completions",
      expect.objectContaining({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: mockPrompt }],
        max_tokens: 900,
        temperature: 0.7
      }),
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: expect.stringContaining("Bearer "),
          "Content-Type": "application/json"
        })
      })
    );

    expect(logger.info).toHaveBeenCalledWith("Sending prompt to OpenAI:");
    expect(logger.info).toHaveBeenCalledWith("Received response from OpenAI:");
  });

  it("logs and throws an error if OpenAI call fails", async () => {
    const errorMessage = "Unauthorized";
    axios.post.mockRejectedValue({
      response: { data: errorMessage }
    });

    await expect(sendPromptToChatGPT("Something")).rejects.toThrow("Failed to generate gift ideas");

    expect(logger.error).toHaveBeenCalledWith("Error contacting OpenAI:", errorMessage);
  });

  it("handles empty or malformed OpenAI responses gracefully", async () => {
    axios.post.mockResolvedValue({
      data: {
        choices: [
          {
            message: {
              content: `1.\n2.\n3.` // Simulates malformed/empty list
            }
          }
        ]
      }
    });

    const result = await sendPromptToChatGPT("Give me gift ideas");
    expect(result).toEqual([]); // Should return an empty array
  });
});
