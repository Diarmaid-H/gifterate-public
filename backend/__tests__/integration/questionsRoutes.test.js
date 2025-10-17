import { describe, it, beforeEach, afterEach, afterAll, expect, vi } from "vitest";
import request from "supertest";
import app from "../../server.js";
import { getDb } from "../../models/index.js";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

// Mock all external dependencies
vi.mock("../../utils/Helpers/generatePrompt.js", () => ({
  default: vi.fn(() => "generated prompt"),
}));

vi.mock("../../utils/OpenAI/sendPromptToChatGPT.js", () => ({
  default: vi.fn(() => ["Idea 1", "Idea 2"]),
}));

vi.mock("../../utils/Helpers/generateEmbeddingsForGiftIdeas.js", () => ({
  default: vi.fn(() => [[0.1, 0.2], [0.3, 0.4]]),
}));

vi.mock("../../utils/Pinecone/pineconeQueryAllEmbeddings.js", () => ({
  default: vi.fn(() => [
    { externalId: "id1", title: "Gift 1" },
    { externalId: "id2", title: "Gift 2" }
  ]),
}));

vi.mock("../../utils/Helpers/interestsQuery.js", () => ({
  getInterestMatches: vi.fn(() => []),
}));

describe("POST /questions/submit", () => {
  let User;
  let token;

  beforeEach(async () => {
    const db = await getDb();
    User = db.User;
    //await db.sequelize.truncate({ cascade: true });

    const user = await User.create({
      user_email: "test@example.com",
      user_password_hash: "hashed",
      user_is_verified: true,
      user_is_admin: false,
    });

    token = jwt.sign(
      { user_id: user.user_id, user_is_admin: false },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should return productIds on valid submission", async () => {
    const answers = {
      1: ["20s"],
      2: ["female"],
      3: ["friend"],
      4: ["birthday"],
      5: ["creative"]
      // ... include at least 3 to test gender extraction
    };

    const res = await request(app)
      .post("/api/questions/submit")
      .set("Cookie", [`token=${token}`])
      .send({ answers });

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.productIds)).toBe(true);
    expect(res.body.productIds.sort()).toEqual(["id1", "id2"].sort());
  });

  it("should include interest matches in the returned productIds", async () => {
    const interestMock = (await import("../../utils/Helpers/interestsQuery.js")).getInterestMatches;
    interestMock.mockResolvedValueOnce([
      { externalId: "int1", title: "Cool Gift" },
    ]);

    const pineconeMock = (await import("../../utils/Pinecone/pineconeQueryAllEmbeddings.js")).default;
    pineconeMock.mockResolvedValueOnce([
      { externalId: "p1", title: "Fun Gift" },
    ]);

    const res = await request(app)
      .post("/api/questions/submit")
      .set("Cookie", [`token=${token}`])
      .send({
        answers: {
          1: ["20s"],
          2: ["female"],
          3: ["friend"],
          4: ["birthday"],
          5: ["creative"],
        }
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.productIds).toEqual(expect.arrayContaining(["p1", "int1"]));
  });

  it("should exclude products with titles matching unselected media terms", async () => {
    const pineconeMock = (await import("../../utils/Pinecone/pineconeQueryAllEmbeddings.js")).default;
    pineconeMock.mockResolvedValueOnce([
      { externalId: "media1", title: "Harry Potter Mug" },
      { externalId: "ok1", title: "Leather Wallet" },
    ]);

    const interestMock = (await import("../../utils/Helpers/interestsQuery.js")).getInterestMatches;
    interestMock.mockResolvedValueOnce([]);

    const res = await request(app)
      .post("/api/questions/submit")
      .set("Cookie", [`token=${token}`])
      .send({
        answers: {
          1: ["20s"],
          2: ["female"],
          3: ["friend"],
          4: ["birthday"],
          5: ["creative"],
          // intentionally omit media-related terms like "Harry Potter"
        }
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.productIds).toEqual(["ok1"]); // "media1" filtered out
  });

  it("should deduplicate products based on externalId", async () => {
    const pineconeMock = (await import("../../utils/Pinecone/pineconeQueryAllEmbeddings.js")).default;
    pineconeMock.mockResolvedValueOnce([
      { externalId: "dup1", title: "Gift A" },
      { externalId: "unique1", title: "Gift B" }
    ]);

    const interestMock = (await import("../../utils/Helpers/interestsQuery.js")).getInterestMatches;
    interestMock.mockResolvedValueOnce([{ externalId: "dup1", title: "Gift A" },]);

    const res = await request(app)
      .post("/api/questions/submit")
      .set("Cookie", [`token=${token}`])
      .send({
        answers: {
          1: ["20s"],
          2: ["female"],
          3: ["friend"],
          4: ["birthday"],
          5: ["creative"],
        }
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.productIds.sort()).toEqual(["dup1", "unique1"].sort());
  });



  it("should return 400 for missing answers", async () => {
    const res = await request(app)
      .post("/api/questions/submit")
      .set("Cookie", [`token=${token}`])
      .send({});

    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe("Invalid answers format");
  });

  it("should return 400 for non-object answers", async () => {
    const res = await request(app)
      .post("/api/questions/submit")
      .set("Cookie", [`token=${token}`])
      .send({ answers: "invalid format" });

    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe("Invalid answers format");
  });

  it("should return 401 if no token is provided", async () => {
    const res = await request(app)
      .post("/api/questions/submit")
      .send({ answers: { 1: ["age"], 2: ["male"] } });

    expect(res.statusCode).toBe(401);
    expect(res.body.message).toMatch(/no token/i);
  });

  it("should return empty productIds if Pinecone returns no matches", async () => {
    const pineconeMock = (await import("../../utils/Pinecone/pineconeQueryAllEmbeddings.js")).default;
    pineconeMock.mockResolvedValueOnce([]); // No matches

    const getInterestMatches = (await import("../../utils/Helpers/interestsQuery.js")).getInterestMatches;
    getInterestMatches.mockResolvedValueOnce([]); // No interest matches either

    const res = await request(app)
      .post("/api/questions/submit")
      .set("Cookie", [`token=${token}`])
      .send({
        answers: {
          1: ["20s"],
          2: ["female"],
          3: ["friend"],
          4: ["birthday"],
          5: ["creative"],
        }
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.productIds).toEqual([]);
  });


  it("should return 500 if embedding generation fails", async () => {
    const mock = (await import("../../utils/Helpers/generateEmbeddingsForGiftIdeas.js")).default;
    mock.mockRejectedValueOnce(new Error("OpenAI broke"));

    const res = await request(app)
      .post("/api/questions/submit")
      .set("Cookie", [`token=${token}`])
      .send({
        answers: {
          1: ["30s"],
          2: ["female"],
          3: ["friend"],
        },
      });

    expect(res.statusCode).toBe(500);
    expect(res.body.error).toBe("We had a server issue finding your products, please try again.");
  });
});
