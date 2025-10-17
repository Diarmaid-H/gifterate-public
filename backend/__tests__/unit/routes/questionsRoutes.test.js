import { beforeEach, describe, it, expect, vi , afterAll} from "vitest";

vi.unmock("../../models/index.js");

vi.mock("../../../utils/Pinecone/pineconeQueryAllEmbeddings.js", () => ({
  default: vi.fn(() => [
    { externalId: "prod1", title: "Product 1" },
    { externalId: "prod2", title: "Product 2" },
    { externalId: "prod3", title: "Product 3" }
  ])
}));

//Mock the middleware so it always passes
vi.mock("../../../middleware/authMiddleware.js", () => ({
    default: (req, res, next) => { 
        req.user = { user_id: 123 };
        next();
    }
}));

// Because generatePrompt is a function, we need to mock the whole module
vi.mock("../../../utils/Helpers/generatePrompt.js", () => ({
    default: vi.fn(() => "This is the prompt")
}));

vi.mock("../../../utils/OpenAI/sendPromptToChatGPT.js", () => ({
  default: vi.fn(() => ["Idea 1", "Idea 2", "Idea 3"])
}));

vi.mock("../../../utils/Helpers/generateEmbeddingsForGiftIdeas.js", () => ({
  default: vi.fn(() => ["embedding1", "embedding2", "embedding3"])
}));

import pineconeQueryAllEmbeddings from "../../../utils/Pinecone/pineconeQueryAllEmbeddings.js";
import generatePrompt from "../../../utils/Helpers/generatePrompt.js";
import request  from "supertest";
import app from "../../../server.js";

describe("POST /api/questions/submit", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    afterAll(() => {
        vi.resetAllMocks();
    });

    it("should return 400 code if no answers submitted", async () => {
        const res = await request(app)
            .post("/api/questions/submit")
            .send();

        expect(res.status).toBe(400);
        expect(res.body.error).toBe("Invalid answers format");
    });

    it("should call generatePrompt if valid answers are submitted", async () => {
        const answers = { 1: ["Football", "Running"], 2: ["Rock"], 3: ["Stylish"]};

        const res = await request(app)
            .post("/api/questions/submit")
            .send({ answers });

        expect(res.status).toBe(200);
        expect(generatePrompt).toHaveBeenCalledWith(answers);
    });

    it("should log a warning if no product matches are found", async () => {
        pineconeQueryAllEmbeddings.mockResolvedValueOnce([]); // override for just this test

        const answers = { 1: ["Football"], 2: ["Male"], 3: ["Friend"] };

        const res = await request(app)
        .post("/api/questions/submit")
        .send({ answers });

        expect(res.status).toBe(200);
        expect(res.body.productIds).toEqual([]);
    });

    it("should log info if product matches are found", async () => {
        const answers = { 1: ["Football"], 2: ["Male"], 3: ["Friend"] };

        pineconeQueryAllEmbeddings.mockResolvedValueOnce([
            { externalId: "prod1", title: "Football Shoes" }
        ]);

        const res = await request(app)
            .post("/api/questions/submit")
            .send({ answers });

        expect(res.status).toBe(200);
        expect(res.body.productIds).toContain("prod1");
    });

    it("should filter out products with exclusion terms in the title", async () => {
        const answers = { 1: ["Football"] }; // "Harry Potter" not selected

        // Override pinecone results with a match that should be filtered
        pineconeQueryAllEmbeddings.mockResolvedValueOnce([
            { externalId: "hp1", title: "hunger games poster" }, // should be filtered out
            { externalId: "prod2", title: "Football Boots" } // should remain
        ]);

        const res = await request(app)
            .post("/api/questions/submit")
            .send({ answers });

        expect(res.status).toBe(200);
        expect(res.body.productIds).toContain("prod2");
        expect(res.body.productIds).not.toContain("hp1"); // was filtered out
    });


    it("should return productIds if valid answers are submitted", async () => {
        const answers = { 1: ["Football", "Running"], 2: ["Rock"], 3: ["Stylish"] };

        const res = await request(app)
            .post("/api/questions/submit")
            .send({ answers });

        expect(res.status).toBe(200);
        expect(res.body.productIds.sort()).toEqual(["prod1", "prod2", "prod3"].sort());
    });

    it("should handle errors gracefully", async () => {
        generatePrompt.mockImplementation(() => {
            throw new Error("Something went wrong");
        });

        const answers = { 1: ["Football"] };

        const res = await request(app)
            .post("/api/questions/submit")
            .send({ answers });

        expect(res.status).toBe(500);
        expect(res.body.error).toBe("We had a server issue finding your products, please try again.");
    });
});