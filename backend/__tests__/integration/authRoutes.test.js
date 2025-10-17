import { beforeEach, afterAll, afterEach, describe, it, expect, vi } from "vitest";

vi.mock("../../utils/Google/googleClient.js", () => ({
    default: {
        verifyIdToken: vi.fn(),
    }
}));

import googleClient from "../../utils/Google/googleClient.js";

// Mock email sending
vi.mock("../../utils/Email/sendEmail.js", () => ({
  default: vi.fn(),
}));

vi.mock("../../utils/Email/sendResetEmail.js", () => ({
  default: vi.fn(),
}));

import request from "supertest";
import app from "../../server.js";
import { getDb } from "../../models/index.js";
import sendVerificationEmail from "../../utils/Email/sendEmail.js";
import sendResetEmail from "../../utils/Email/sendResetEmail.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();


describe("POST /auth/register", () => {

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should register a new user with valid input", async () => {
    const res = await request(app).post("/api/auth/register").send({
      user_email: "test@example.com",
      user_password: "Password123!",
      user_name: "TestUser",
    });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty("message");
    expect(res.body).toHaveProperty("user_id");
    expect(sendVerificationEmail).toHaveBeenCalled();
  });

  it("should reject invalid email format", async () => {
    const res = await request(app).post("/api/auth/register").send({
      user_email: "invalid-email",
      user_password: "Password123!",
      user_name: "TestUser",
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe("Please enter a valid email address.");
  });

  it("should reject weak password", async () => {
    const res = await request(app).post("/api/auth/register").send({
      user_email: "test2@example.com",
      user_password: "123", // too weak
      user_name: "TestUser",
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch("Password must be at least 8 characters long.");
  });

  it("should not allow duplicate email registration", async () => {
    const db = await getDb();
    const { User } = db;

    await User.create({
      user_email: "duplicate@example.com",
      user_password_hash: "hashed",
      user_is_verified: true,
      user_verification_token: null,
      user_name: "TestUser",
    });

    const res = await request(app).post("/api/auth/register").send({
      user_email: "duplicate@example.com",
      user_password: "Password123!",
      user_name: "TestUser",
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe("Unable to create account. Please check your details and try again. If you signed up with Google, you need to sign in using Google.");
  });

  it("should reject disposable email domains", async () => {
    const res = await request(app).post("/api/auth/register").send({
      user_email: "someone@mailinator.com", // common disposable domain
      user_password: "Password123!",
      user_name: "TestUser",
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe("Disposable email addresses are not allowed.");
  });

  it("should return 500 if database throws an error", async () => {
    const db = await getDb();
    const { User } = db;

    vi.spyOn(User, "findOne").mockRejectedValueOnce(new Error("DB error"));

    const res = await request(app).post("/api/auth/register").send({
      user_email: "error@example.com",
      user_password: "Password123!",
      user_name: "TestUser",
    });

    expect(res.statusCode).toBe(500);
    expect(res.body.message).toBe("We had a server issue creating your account, please try again.");
  });
});

describe("POST /auth/google", () => {

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should sign up a new user using Google", async () => {
    // Setup mock payload for new user
    googleClient.verifyIdToken.mockResolvedValueOnce({
        getPayload: () => ({ email: "newuser@example.com" })
    });

    const res = await request(app)
      .post("/api/auth/google")
      .send({ token: "valid-google-token" });

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe("Signed up with Google");
    expect(res.headers["set-cookie"]).toBeDefined();
  });

  it("should sign in an existing Google user", async () => {
    const db = await getDb();
    const { User } = db;

    // Create user without password (Google sign-up)
    await User.create({
      user_email: "googleuser@example.com",
      user_password_hash: null,
      user_is_verified: true,
      user_verification_token: null,
    });

    googleClient.verifyIdToken.mockResolvedValueOnce({
        getPayload: () => ({ email: "googleuser@example.com" })
    });

    const res = await request(app)
      .post("/api/auth/google")
      .send({ token: "valid-google-token" });

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe("Signed in with Google");
    expect(res.headers["set-cookie"]).toBeDefined();
  });

  it("should reject Google login if email is already registered with a password", async () => {
    const db = await getDb();
    const { User } = db;

    await User.create({
      user_email: "conflictuser@example.com",
      user_password_hash: "hashed",
      user_is_verified: true,
      user_verification_token: null,
    });

    googleClient.verifyIdToken.mockResolvedValueOnce({
        getPayload: () => ({ email: "conflictuser@example.com" })
    });

    const res = await request(app)
      .post("/api/auth/google")
      .send({ token: "valid-google-token" });

    expect(res.statusCode).toBe(403);
    expect(res.body.message).toBe("This email is already registered with a password. Please sign in manually.");
  });

  it("should return 401 for invalid Google token", async () => {
    googleClient.verifyIdToken.mockRejectedValueOnce(new Error("Invalid token"));

    const res = await request(app)
      .post("/api/auth/google")
      .send({ token: "invalid-google-token" });

    expect(res.statusCode).toBe(401);
    expect(res.body.message).toBe("Invalid Google token");
  });

  it("should return 401 if DB fails unexpectedly", async () => {
    const db = await getDb();
    const { User } = db;

    googleClient.verifyIdToken.mockResolvedValueOnce({
        getPayload: () => ({ email: "erroruser@example.com" })
    });

    vi.spyOn(User, "findOne").mockRejectedValueOnce(new Error("DB failure"));

    const res = await request(app)
      .post("/api/auth/google")
      .send({ token: "valid-google-token" });

    expect(res.statusCode).toBe(401);
    expect(res.body.message).toBe("Invalid Google token");
  });
});

describe("GET /verify/:token", () => {
  let User;

  beforeEach(async () => {
    const db = await getDb();
    User = db.User;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should verify account with a valid token", async () => {
    const testUser = await User.create({
      user_email: "test@example.com",
      user_is_verified: false,
      user_verification_token: "validtoken123"
    });

    const res = await request(app).get("/api/auth/verify/validtoken123");

    expect(res.status).toBe(302);
    expect(res.headers.location).toBe("http://localhost:5173/login?verified=true");

    const updatedUser = await User.findOne({ where: { user_email: "test@example.com" } });
    expect(updatedUser.user_is_verified).toBe(true);
    expect(updatedUser.user_verification_token).toBeNull();
  });

  it("should return 400 for an invalid token", async () => {
    const res = await request(app).get("/api/auth/verify/invalidtoken");

    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Invalid or expired verification link");
  });

  it("should return 500 if db query fails", async () => {
    const mockFindOne = vi.fn().mockRejectedValue(new Error("DB failure"));
    vi.spyOn(User, "findOne").mockReturnValue({ findOne: mockFindOne });

    const res = await request(app).get("/api/auth/verify/failtoken");

    expect(res.status).toBe(500);
    expect(res.body.message).toBe("We had a server issue verifying your account, please try again.");
  });
});

describe("POST /api/auth/login", () => {
    let User;

  beforeEach(async () => {
    const db = await getDb();
    User = db.User;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should login successfully with valid credentials", async () => {
    const hashed = await bcrypt.hash("Password1!", 12);
    const created = await User.create({
      user_email: "test@example.com",
      user_password_hash: hashed,
      user_is_verified: true,
      user_is_admin: false,
    });

    console.log("Created user:", created.toJSON());

    const fetched = await User.findOne({ where: { user_email: "test@example.com" } });

    console.log("Fetched user (raw):", fetched);

    const res = await request(app).post("/api/auth/login").send({
      user_email: "test@example.com",
      user_password: "Password1!"
    });

    expect(res.status).toBe(200);
    expect(res.body.message).toBe("Login successful");
    expect(res.body.user.user_email).toBe("test@example.com");
    expect(res.headers['set-cookie']).toBeDefined();
  });

  it("should fail for invalid email format", async () => {
    const res = await request(app).post("/api/auth/login").send({
      user_email: "not-an-email",
      user_password: "Password1!"
    });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch("Please enter a valid email address.");
  });

  it("should fail for invalid password format", async () => {
    const res = await request(app).post("/api/auth/login").send({
      user_email: "test@example.com",
      user_password: "short"
    });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch("Password must be at least 8 characters long.");
  });

  it("should return 400 for non-existent user", async () => {
    const res = await request(app).post("/api/auth/login").send({
      user_email: "nouser@example.com",
      user_password: "Password1!"
    });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Email or password is invalid");
  });

  it("should return 400 for incorrect password", async () => {
    const hashed = await bcrypt.hash("Password1!", 12);
    await User.create({
      user_email: "test@example.com",
      user_password_hash: hashed,
      user_is_verified: true,
      user_is_admin: false,
    });

    const res = await request(app).post("/api/auth/login").send({
      user_email: "test@example.com",
      user_password: "WrongPass1!"
    });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Email or password is invalid");
  });

  it("should return 500 on server error", async () => {
    vi.spyOn(User, "findOne").mockRejectedValueOnce(new Error("DB failed"));

    const res = await request(app).post("/api/auth/login").send({
      user_email: "test@example.com",
      user_password: "Password1!"
    });

    expect(res.status).toBe(500);
    expect(res.body.message).toBe("We had a server issue logging in, please try again.");
  });
});

describe("POST /api/auth/forgot-password", () => {
  let User;

  beforeEach(async () => {
    const db = await getDb();
    User = db.User;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  }); 
  
  it("should respond 200 and send reset email if user exists", async () => {
    await User.create({
      user_email: "test@example.com",
      user_password_hash: "hashedpass",
      user_is_verified: true,
    });

    const res = await request(app).post("/api/auth/forgot-password").send({
      user_email: "test@example.com"
    });

    expect(res.status).toBe(200);
    expect(res.body.message).toMatch(/reset link has been sent/i);

    const updatedUser = await User.findOne({ where: { user_email: "test@example.com" } });
    expect(updatedUser.user_password_reset_token).toBeDefined();
    expect(updatedUser.user_password_reset_expires).toBeInstanceOf(Date);

    expect(sendResetEmail).toHaveBeenCalledWith("test@example.com", expect.any(String));
  });

  it("should respond 200 even if user does not exist", async () => {
    const res = await request(app).post("/api/auth/forgot-password").send({
      user_email: "nonexistent@example.com"
    });

    expect(res.status).toBe(200);
    expect(res.body.message).toMatch(/reset link has been sent/i);
    expect(sendResetEmail).not.toHaveBeenCalled();
  });

  it("should respond 400 for invalid email format", async () => {
    const res = await request(app).post("/api/auth/forgot-password").send({
      user_email: "not-an-email"
    });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/invalid email format/i);
  });

  it("should respond 429 if user exceeded request limit", async () => {
    const now = new Date();
    await User.create({
      user_email: "limited@example.com",
      user_password_hash: "hashedpass",
      user_is_verified: true,
      user_reset_request_count: 3,
      user_reset_request_time: now,
    });

    const res = await request(app).post("/api/auth/forgot-password").send({
      user_email: "limited@example.com"
    });

    expect(res.status).toBe(429);
    expect(res.body.message).toMatch(/too many password reset requests/i);
    expect(sendResetEmail).not.toHaveBeenCalled();
  });

  it("should respond 500 on server error", async () => {
    vi.spyOn(User, "findOne").mockRejectedValueOnce(new Error("DB failure"));

    const res = await request(app).post("/api/auth/forgot-password").send({
      user_email: "test@example.com"
    });

    expect(res.status).toBe(500);
    expect(res.body.message).toMatch(/We had a server issue with forgot password. Please try again./i);
  });
});

describe("POST /api/auth/reset-password/:token", () => {
  let User;

  beforeEach(async () => {
    const db = await getDb();
    User = db.User;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  }); 

  it("should reset password for valid token and valid password", async () => {
    const token = "validresettoken";
    const expires = new Date(Date.now() + 1000 * 60 * 30); // 30 mins from now

    const user = await User.create({
      user_email: "reset@example.com",
      user_password_hash: "oldhashedpassword",
      user_password_reset_token: token,
      user_password_reset_expires: expires,
    });

    const res = await request(app)
      .post(`/api/auth/reset-password/${token}`)
      .send({ newPassword: "NewPass1!" });

    expect(res.status).toBe(200);
    expect(res.body.message).toMatch(/successfully reset/i);

    const updatedUser = await User.findByPk(user.user_id);
    const isMatch = await bcrypt.compare("NewPass1!", updatedUser.user_password_hash);
    expect(isMatch).toBe(true);
    expect(updatedUser.user_password_reset_token).toBeNull();
    expect(updatedUser.user_password_reset_expires).toBeNull();
  });

  it("should return 400 for invalid password format", async () => {
    const res = await request(app)
      .post("/api/auth/reset-password/faketoken")
      .send({ newPassword: "short" });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/invalid password/i);
  });

  it("should return 400 for invalid or expired token (user not found)", async () => {
    const res = await request(app)
      .post("/api/auth/reset-password/invalidtoken")
      .send({ newPassword: "ValidPass1!" });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/invalid or expired token/i);
  });

  it("should return 400 if token has expired", async () => {
    const expiredDate = new Date(Date.now() - 1000 * 60); // 1 minute ago
    const user = await User.create({
      user_email: "expired@example.com",
      user_password_hash: "oldhash",
      user_password_reset_token: "expiredtoken",
      user_password_reset_expires: expiredDate,
    });

    const res = await request(app)
      .post("/api/auth/reset-password/expiredtoken")
      .send({ newPassword: "ValidPass1!" });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/token has expired/i);
  });

  it("should reset request count if last reset was over an hour ago", async () => {
    const { User } = await getDb();

    const overAnHourAgo = new Date(Date.now() - 1000 * 60 * 61); // 61 minutes ago

    const user = await User.create({
      user_name: "TestUser",
      user_email: "oldrequest@example.com",
      user_password_hash: "somehash",
      user_is_verified: true,
      user_reset_request_count: 2,
      user_reset_request_time: overAnHourAgo,
    });

    const res = await request(app).post("/api/auth/forgot-password").send({
      user_email: "oldrequest@example.com"
    });

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toMatch(/reset link has been sent/i);

    const updatedUser = await User.findOne({ where: { user_email: "oldrequest@example.com" } });
    expect(updatedUser.user_reset_request_count).toBe(1);
  });


  it("should return 500 if DB query throws", async () => {
    vi.spyOn(User, "findOne").mockRejectedValueOnce(new Error("DB fail"));

    const res = await request(app)
      .post("/api/auth/reset-password/failtoken")
      .send({ newPassword: "ValidPass1!" });

    expect(res.status).toBe(500);
    expect(res.body.message).toMatch(/We had a server issue resetting your password. Please try again./i);
  });
});

describe("POST /api/auth/logout", () => {
  it("should logout user and clear the cookie", async () => {
    const { User } = await getDb();

    const hashedPassword = await bcrypt.hash("Test123!", 12);

    const user = await User.create({
      user_name: "TestUser",
      user_email: "logoutuser@example.com",
      user_password_hash: hashedPassword,
    });

    const token = jwt.sign(
      { user_id: user.user_id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    const res = await request(app)
      .post("/api/auth/logout")
      .set("Cookie", [`token=${token}`]);

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe("Logged out successfully!");
    });
});