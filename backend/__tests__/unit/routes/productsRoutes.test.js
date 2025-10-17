import { mockFindAll, mockDb, mockFindByPk } from "../../../__mocks__/mockDb.js";
import { PineconeDeleteOne } from "../../../utils/Pinecone/pineconeDeleteOne.js";
import request from "supertest";
import { describe, it, expect, vi, beforeEach, afterAll } from "vitest";

import app from "../../../server.js";

// Mock DB
vi.mock("../../../models/index.js", () => mockDb);

// Mock auth & admin middleware
vi.mock("../../../middleware/authMiddleware.js", () => ({
  default: (req, res, next) => {
    req.user = { user_id: 1, user_is_admin: true };
    next();
  }
}));

vi.mock("../../../middleware/adminMiddleware.js", () => ({
  default: (req, res, next) => next()
}));

vi.mock("../../../utils/Pinecone/pineconeDeleteOne.js", () => ({
  PineconeDeleteOne: vi.fn()
}));

beforeEach(() => {
  vi.clearAllMocks();
});

afterAll(() => {
  vi.resetAllMocks();
});

describe("GET /api/products/all", () => {
  it("should return 200 and list of available products", async () => {
    const mockProducts = [
      { id: 1, name: "Product A", available: true },
      { id: 2, name: "Product B", available: true }
    ];

    mockFindAll.mockResolvedValue(mockProducts);

    const res = await request(app).get("/api/products/all");

    expect(res.status).toBe(200);
    expect(res.body).toEqual(mockProducts);
    expect(mockFindAll).toHaveBeenCalledWith({
      order: [["createdAt", "DESC"]],
      limit: 200
    });
  });

  it("should return 500 if database query fails", async () => {
    mockFindAll.mockRejectedValue(new Error("DB Failure"));

    const res = await request(app).get("/api/products/all");

    expect(res.status).toBe(500);
    expect(res.body.error).toBe("Failed to fetch products");
  });
});

describe("GET /api/products/featured", () => {
  it("should return 200 and an array of products", async () => {
    const fakeProducts = [
      { id: "abc-123", name: "Product A" },
      { id: "def-456", name: "Product B" },
      { id: "ghi-789", name: "Product C" }
    ];

    mockFindAll.mockResolvedValue(fakeProducts);

    const res = await request(app).get("/api/products/featured");

    expect(res.status).toBe(200);
    expect(res.body).toEqual(fakeProducts);
    expect(mockFindAll).toHaveBeenCalledTimes(1);

    const queryArgs = mockFindAll.mock.calls[0][0];
    expect(queryArgs).toHaveProperty("where");
    expect(Array.isArray(queryArgs.where.id)).toBe(true);
    expect(queryArgs.where.id.length).toBeLessThanOrEqual(6);
  });

  it("should return 500 if database query fails", async () => {
    mockFindAll.mockRejectedValue(new Error("DB error"));

    const res = await request(app).get("/api/products/featured");

    expect(res.status).toBe(500);
    expect(res.body.error).toBe("Failed to load featured products");
  });
});

describe("POST /api/products/by-ids", () => {
  it("should return 400 if ids is missing", async () => {
    const res = await request(app)
      .post("/api/products/by-ids")
      .send({});

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Invalid or missing product IDs");
  });

  it("should return 400 if ids is not an array", async () => {
    const res = await request(app)
      .post("/api/products/by-ids")
      .send({ ids: "not-an-array" });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Invalid or missing product IDs");
  });

  it("should return 400 if ids is an empty array", async () => {
    const res = await request(app)
      .post("/api/products/by-ids")
      .send({ ids: [] });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Invalid or missing product IDs");
  });

  it("should return 200 and products if valid ids are sent", async () => {
    const ids = ["ebay123", "ebay456"];
    const mockProducts = [
      { externalId: "ebay123", name: "Product 1", available: true, increment: vi.fn() },
      { externalId: "ebay456", name: "Product 2", available: true, increment: vi.fn() }
    ];

    mockFindAll.mockResolvedValue(mockProducts);

    const res = await request(app)
      .post("/api/products/by-ids")
      .send({ ids });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject([
      { externalId: "ebay123", name: "Product 1", available: true, },
      { externalId: "ebay456", name: "Product 2", available: true, }
    ]);
    expect(mockFindAll).toHaveBeenCalledWith({
      where: { externalId: ids, available: true }
    });
  });

  it("should return 500 if database throws an error", async () => {
    mockFindAll.mockRejectedValue(new Error("DB failure"));

    const res = await request(app)
      .post("/api/products/by-ids")
      .send({ ids: ["ebay123"] });

    expect(res.status).toBe(500);
    expect(res.body.error).toBe("We had a server issue getting the products for you, please try again.");
  });
});

describe("DELETE /api/products/:id", () => {
  it("should return 404 if product not found", async () => {
    mockFindByPk.mockResolvedValue(null);

    const res = await request(app).delete("/api/products/abc123");

    expect(res.status).toBe(404);
    expect(res.body.error).toBe("Product not found");
  });

  it("should delete product and call PineconeDeleteOne", async () => {
    const mockDestroy = vi.fn();
    const product = {
      externalId: "ebay123",
      title: "Sample Product",
      destroy: mockDestroy
    };

    mockFindByPk.mockResolvedValue(product);

    const res = await request(app).delete("/api/products/abc123");

    expect(res.status).toBe(200);
    expect(res.body.message).toBe("Sample Product Product and embedding deleted");
    expect(mockDestroy).toHaveBeenCalledTimes(1);
    expect(PineconeDeleteOne).toHaveBeenCalledWith("ebay123");
  });

  it("should return 500 if deletion fails", async () => {
    mockFindByPk.mockRejectedValue(new Error("DB failure"));

    const res = await request(app).delete("/api/products/abc123");

    expect(res.status).toBe(500);
    expect(res.body.error).toBe("Server error");
  });
});
