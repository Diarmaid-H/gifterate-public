import { beforeEach, afterEach, afterAll, describe, it, expect } from "vitest";
import request from "supertest";
import app from "../../server.js";
import { getDb } from "../../models/index.js";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
//import { v4 as uuidv4 } from "uuid";
import { randomUUID } from "crypto"; 

dotenv.config();

vi.mock("../../utils/Pinecone/pineconeDeleteOne.js", () => ({
  PineconeDeleteOne: vi.fn().mockResolvedValue(true),
}));

import { PineconeDeleteOne } from "../../utils/Pinecone/pineconeDeleteOne.js";

describe("GET /api/products/all", () => {
  let Product, User;
  let adminToken, userToken;

  beforeEach(async () => {
    const db = await getDb();
    Product = db.Product;
    User = db.User;

    // Create users
    const adminUser = await User.create({
      user_email: "admin@example.com",
      user_password_hash: "hashed",
      user_is_verified: true,
      user_is_admin: true,
    });

    const regularUser = await User.create({
      user_email: "user@example.com",
      user_password_hash: "hashed",
      user_is_verified: true,
      user_is_admin: false,
    });

    // Generate JWTs
    adminToken = jwt.sign(
      { user_id: adminUser.user_id, user_is_admin: true },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    userToken = jwt.sign(
      { user_id: regularUser.user_id, user_is_admin: false },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    // Add products
    await Product.bulkCreate([
      {
        externalId: "123",
        title: "Available Product",
        price: 19.99,
        priceEur: 20,
        priceUsd: 22,
        link: "https://example.com/123",
        imageUrl: "https://example.com/image1.jpg",
        available: true,
        source: "ebay",
      },
      {
        externalId: "456",
        title: "Unavailable Product",
        price: 24.99,
        priceEur: 25,
        priceUsd: 27,
        link: "https://example.com/456",
        imageUrl: "https://example.com/image2.jpg",
        available: false,
        source: "ebay",
      },
    ]);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should return 401 if no token is provided", async () => {
    const res = await request(app).get("/api/products/all");
    expect(res.statusCode).toBe(401);
    expect(res.body.message).toMatch(/no token provided/i);
  });

  it("should return 403 if non-admin token is used", async () => {
    const res = await request(app)
      .get("/api/products/all")
      .set("Cookie", [`token=${userToken}`]);

    expect(res.statusCode).toBe(403);
  });

  it("should return products for admin", async () => {
    const res = await request(app)
      .get("/api/products/all")
      .set("Cookie", [`token=${adminToken}`]);

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(2);
  });

  it("should return 500 if Product.findAll throws", async () => {
    const spy = vi.spyOn(Product, "findAll").mockRejectedValueOnce(new Error("DB failure"));

    const res = await request(app)
      .get("/api/products/all")
      .set("Cookie", [`token=${adminToken}`]);

    expect(res.statusCode).toBe(500);
    expect(res.body.error).toBe("Failed to fetch products");

    spy.mockRestore();
  });
});

describe("GET /products/featured", () => {
  let Product;

  // Some of the real UUIDs from your featuredIds array
  const testFeaturedIds = [
    "f27bc29d-e8ef-4968-94bc-dcffe0541d07",
    "8af7dbfb-9065-434c-8510-c2c8cdb1d064",
    "3f34e947-a429-44a5-95ce-42ebac5cf05a",
    "dce88c21-3c94-4e66-8864-94db34c2fe39",
    "b03df9fe-3a5d-4277-9332-66322ab641de",
    "ceb60220-7c34-4517-bb73-9b0940ff9363",
  ];

  beforeEach(async () => {
    const db = await getDb();
    Product = db.Product;

    const testProducts = testFeaturedIds.map((id, i) => ({
      id,
      externalId: `test-ebay-${i}`,
      title: `Featured Product ${i}`,
      price: 10 + i,
      priceEur: 10 + i,
      priceUsd: 10 + i,
      link: `https://example.com/${i}`,
      imageUrl: `https://example.com/img${i}.jpg`,
      available: true,
      source: "ebay",
    }));

    await Product.bulkCreate(testProducts);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should return up to 6 featured products", async () => {
    const res = await request(app).get("/api/products/featured");

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeLessThanOrEqual(6);

    res.body.forEach((product) => {
      expect(testFeaturedIds).toContain(product.id);
      expect(product).toHaveProperty("title");
      expect(product).toHaveProperty("price");
    });
  });

  it("should return empty array if none of the featured products exist", async () => {
    const db = await getDb();
    await db.sequelize.truncate({ cascade: true }); // remove all products

    const res = await request(app).get("/api/products/featured");

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body).toHaveLength(0);
  });

  it("should return 500 if database throws", async () => {
    const spy = vi
      .spyOn(Product, "findAll")
      .mockRejectedValueOnce(new Error("DB error"));

    const res = await request(app).get("/api/products/featured");

    expect(res.statusCode).toBe(500);
    expect(res.body).toHaveProperty("error", "Failed to load featured products");

    spy.mockRestore();
  });
});

describe("POST /products/by-ids", () => {
  let Product, User;
  let userToken;

  const sampleProducts = [
    {
      externalId: "test-ebay-1",
      title: "Test Product 1",
      price: 20.0,
      priceEur: 20.0,
      priceUsd: 21.0,
      link: "https://example.com/1",
      imageUrl: "https://example.com/img1.jpg",
      available: true,
      source: "ebay"
    },
    {
      externalId: "test-ebay-2",
      title: "Test Product 2",
      price: 30.0,
      priceEur: 30.0,
      priceUsd: 32.0,
      link: "https://example.com/2",
      imageUrl: "https://example.com/img2.jpg",
      available: true,
      source: "ebay",
    },
  ];

  beforeEach(async () => {
    const db = await getDb();
    Product = db.Product;
    User = db.User;

    // Create user and token
    const user = await User.create({
      user_email: "user@example.com",
      user_password_hash: "hashed",
      user_is_verified: true,
      user_is_admin: false,
    });

    userToken = jwt.sign(
      { user_id: user.user_id, user_is_admin: user.user_is_admin },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    await Product.bulkCreate(sampleProducts);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should return matching products by externalId", async () => {
    const res = await request(app)
      .post("/api/products/by-ids")
      .set("Cookie", [`token=${userToken}`])
      .send({ ids: ["test-ebay-1", "test-ebay-2"] });

    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBe(2);
    expect(res.body[0].externalId).toMatch(/^test-ebay/);
    expect(res.body[1].externalId).toMatch(/^test-ebay/);
  });

  it("should return empty array if no ids match", async () => {
    const res = await request(app)
      .post("/api/products/by-ids")
      .set("Cookie", [`token=${userToken}`])
      .send({ ids: ["nonexistent-ebay-id"] });

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body).toHaveLength(0);
  });

  it("should return 400 if no ids are provided", async () => {
    const res = await request(app)
      .post("/api/products/by-ids")
      .set("Cookie", [`token=${userToken}`])
      .send({});

    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty("error", "Invalid or missing product IDs");
  });

  it("should return 400 if ids is not an array", async () => {
    const res = await request(app)
      .post("/api/products/by-ids")
      .set("Cookie", [`token=${userToken}`])
      .send({ ids: "not-an-array" });

    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty("error", "Invalid or missing product IDs");
  });

  it("should return 401 if no token is provided", async () => {
    const res = await request(app)
      .post("/api/products/by-ids")
      .send({ ids: ["test-ebay-1"] });

    expect(res.statusCode).toBe(401);
    expect(res.body.message).toMatch(/no token provided/i);
  });

  it("should return 500 if database throws", async () => {
    vi.spyOn(Product, "findAll").mockRejectedValueOnce(new Error("DB failure"));

    const res = await request(app)
      .post("/api/products/by-ids")
      .set("Cookie", [`token=${userToken}`])
      .send({ ids: ["test-ebay-1"] });

    expect(res.statusCode).toBe(500);
    expect(res.body).toHaveProperty("error", "We had a server issue getting the products for you, please try again.");
  });
});

describe("DELETE /products/:id", () => {
  let Product, User;
  let adminToken, userToken;
  let productIdToDelete;

  beforeEach(async () => {
    const db = await getDb();
    Product = db.Product;
    User = db.User;

    // Create users
    const adminUser = await User.create({
      user_email: "admin@example.com",
      user_password_hash: "hashed",
      user_is_verified: true,
      user_is_admin: true,
    });

    const regularUser = await User.create({
      user_email: "user@example.com",
      user_password_hash: "hashed",
      user_is_verified: true,
      user_is_admin: false,
    });

    adminToken = jwt.sign(
      { user_id: adminUser.user_id, user_is_admin: true },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    userToken = jwt.sign(
      { user_id: regularUser.user_id, user_is_admin: false },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    const product = await Product.create({
      externalId: "delete-ebay-1",
      title: "Deletable Product",
      price: 99.99,
      priceEur: 100,
      priceUsd: 105,
      link: "https://example.com/delete",
      imageUrl: "https://example.com/delete.jpg",
      available: true,
      source: "ebay",
    });

    productIdToDelete = product.id;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should delete a product and call Pinecone for admin user", async () => {
    const res = await request(app)
      .delete(`/api/products/${productIdToDelete}`)
      .set("Cookie", [`token=${adminToken}`]);

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toMatch(/Product and embedding deleted/i);
    expect(PineconeDeleteOne).toHaveBeenCalledWith("delete-ebay-1");

    const db = await getDb();
    const deleted = await db.Product.findByPk(productIdToDelete);
    expect(deleted).toBeNull();
  });

  it("should return 404 if product not found", async () => {
    const validFakeId = randomUUID();

    const res = await request(app)
      .delete(`/api/products/${validFakeId}`)
      .set("Cookie", [`token=${adminToken}`]);

    expect(res.statusCode).toBe(404);
    expect(res.body.error).toBe("Product not found");
  });

  it("should return 401 if no token is provided", async () => {
    const res = await request(app).delete(`/api/products/${productIdToDelete}`);
    expect(res.statusCode).toBe(401);
    expect(res.body.message).toMatch(/no token provided/i);
  });

  it("should return 403 if non-admin tries to delete", async () => {
    const res = await request(app)
      .delete(`/api/products/${productIdToDelete}`)
      .set("Cookie", [`token=${userToken}`]);

    expect(res.statusCode).toBe(403);
    expect(res.body.message).toBe("Admin access required");
  });

  it("should return 500 if DB throws error", async () => {
    const db = await getDb();
    const spy = vi.spyOn(db.Product, "findByPk").mockRejectedValueOnce(new Error("DB exploded"));

    const res = await request(app)
      .delete(`/api/products/${productIdToDelete}`)
      .set("Cookie", [`token=${adminToken}`]);

    expect(res.statusCode).toBe(500);
    expect(res.body.error).toBe("Server error");

    spy.mockRestore();
  });
});

