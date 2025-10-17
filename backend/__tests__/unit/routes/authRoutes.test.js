import { describe, test, expect, vi, beforeEach, afterEach, afterAll } from "vitest";
import request from "supertest";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import sendResetEmail from "../../../utils/Email/sendResetEmail.js";
import sendVerificationEmail from "../../../utils/Email/sendEmail.js";
import { mockFindOne, mockCreate, mockDb } from "../../../__mocks__/mockDb.js";
import { mockGoogleAuth, mockVerifyIdToken } from "../../../__mocks__/mockGoogleAuth.js";

vi.mock("../../../models/index.js", () => mockDb);

vi.mock("google-auth-library", () => mockGoogleAuth);

// Mock the email function
vi.mock("../../../utils/Email/sendEmail.js", () => ({
  default: vi.fn()
}));

vi.mock("../../../utils/Email/sendResetEmail.js", () => ({
  default: vi.fn()
}));

vi.mock("disposable-email-domains", () => ({ // ({ }) - this returns an object, not writing a function body.
    default: ["mailinator.com"]
}));

vi.mock("bcryptjs", () => ({
    default: {
        hash: vi.fn().mockResolvedValue("$2a$12$mockedHashValue"),
        compare: vi.fn()
    }
}));

vi.mock("../../../middleware/authMiddleware.js", () => ({
  default: (req, res, next) => {
    req.user = { user_id: 1 }; // mock authenticated user
    next();
  }
}));

import app from "../../../server.js";  // Import Express app

// Reset mocks before each test
beforeEach(() => {
    vi.clearAllMocks();
});

afterAll(() => {
  vi.resetAllMocks();
});

describe("POST /api/auth/register", () => {
    it("should return 400 if email or password is missing", async () => {
        const res = await request(app) // Express, pretend a user is sending a post request here with this body, give me a response to test with.
            .post("/api/auth/register")
            .send({ user_email: "not an email", user_password: "123" });

        expect(res.status).toBe(400);
        expect(res.body.message).toBe('"user_name" is required');
    });

    it("should return 400 if user already exists", async () => {
        // This email could be different from above,
        // It only matters that the mock resolved value shows an email being returned, meaning a user has been found.
        const testEmail = "test@example.com" 

        mockFindOne.mockResolvedValue({ user_email: testEmail });

        const res = await request(app)
            .post("/api/auth/register")
            .send({ user_name: "TestUser", user_email: testEmail, user_password: "Valid_Password1!" });

        expect(mockFindOne).toHaveBeenCalledWith({ where: { user_email: testEmail }});
        expect(res.status).toBe(400);
        expect(res.body.message).toBe("Unable to create account. Please check your details and try again. If you signed up with Google, you need to sign in using Google.");
    });

    it("should reject disposable email addresses", async () => {
        mockFindOne.mockResolvedValue(null);

        const res = await request(app)
            .post("/api/auth/register")
            .send({ user_name: "TestUser", user_email: "test@mailinator.com", user_password: "Password1!" });

        expect(res.status).toBe(400);
        expect(res.body.message).toMatch(/Disposable email addresses are not allowed/i);
    });


    it("should register user and send email", async () => {
        mockFindOne.mockResolvedValue(null);
        mockCreate.mockResolvedValue({ user_id: 1 });

        sendVerificationEmail.mockResolvedValue();

        const res = await request(app)
            .post("/api/auth/register")
            .send({ user_name: "TestUser", user_email: "new@example.com", user_password: "Password1!" });

        expect(res.status).toBe(201);
        expect(res.body.message).toMatch("User registered successfully! Check your email to verify your account.");

        expect(sendVerificationEmail).toHaveBeenCalledTimes(1);

        expect(mockCreate).toHaveBeenCalledTimes(1);
        expect(mockCreate).toHaveBeenCalledWith(expect.objectContaining({
            user_email: "new@example.com",
            user_password_hash: expect.stringMatching(/^\$2[aby]\$/),
            user_is_verified: false,
            user_verification_token: expect.any(String)
        }));
    });

    it("should handle server errors", async () => {
        mockFindOne.mockRejectedValue(new Error("DB error"));

        const res = await request(app)
            .post("/api/auth/register")
            .send({ user_name: "TestUser", user_email: "test@example.com", user_password: "Valid_password1!" });
        
        expect(res.status).toBe(500);
        expect(res.body.message).toBe("We had a server issue creating your account, please try again.");
    });
});

// Add test for google route
describe("POST /api/auth/google", () => {
    it("should return 403 if a user attempts to sign in with Google using an existing manual account", async () => {
        const mockUser = {
            user_email: "test@example.com",
            user_password_hash: "password_hash_1!"
        };

        mockFindOne.mockResolvedValue(mockUser);

        const res = await request(app)
                        .post("/api/auth/google")
                        .send({ token: "fake_google_token" });

        expect(res.status).toBe(403);
        expect(res.body.message).toBe("This email is already registered with a password. Please sign in manually.");
    });

    it("should return 200 if a user signs in using Google", async () => {
        const mockUser = {
            user_id: 1,
            user_email: "test@example.com",
            user_password_hash: null,
            user_is_verified: true,
            user_verification_token: null
        };

        // vi.spyOn(userModel, "findOne").mockResolvedValue(mockUser);
        mockFindOne.mockResolvedValue(mockUser);

        const res = await request(app)
                            .post("/api/auth/google")
                            .send({ token: "fake_google_token" });

        expect(res.status).toBe(200);
        expect(res.body.message).toBe("Signed in with Google");
        expect(res.headers['set-cookie']).toBeDefined();
    });

    it("should return 200 if a user is created using Google", async () => {
        mockFindOne.mockResolvedValue(null);

        const mockUser = {
            user_id: 1,
            user_email: "test@example.com",
            user_password_hash: null,
            user_is_verified: true,
            user_verification_token: null
        };

        mockCreate.mockResolvedValue(mockUser);

        const res = await request(app)
                            .post("/api/auth/google")
                            .send({ token: "fake_google_token" });

        expect(res.status).toBe(200);
        expect(res.body.message).toBe("Signed up with Google");
        expect(res.headers['set-cookie']).toBeDefined();
    });

    it("should return 401 if the google token is invalid", async () => {
        mockVerifyIdToken.mockRejectedValueOnce(new Error("Invalid Google token"));

        const res = await request(app)
                        .post("/api/auth/google")
                        .send({ token: "invalid_token" });

        expect(res.status).toBe(401);
        expect(res.body.message).toBe("Invalid Google token");      
    });
});

describe("GET /api/auth/verify/:token", () => {
    it("should return 400 if no user found for token", async () => {
        mockFindOne.mockResolvedValue(null);

        const res = await request(app).get("/api/auth/verify/invalidToken");

        expect(res.status).toBe(400);
        expect(res.body.message).toBe("Invalid or expired verification link");
    });

    it("should verify a user if valid user and valid token", async () => {
        const saveMock = vi.fn();

        const mockUser = {
            user_id: 1,
            user_email: "verified@example.com",
            user_verification_token: "validToken",
            user_is_verified: false,
            save: saveMock // is used in route when user.save() is called.
        }

        mockFindOne.mockResolvedValue(mockUser);

        const res = await request(app).get("/api/auth/verify/validToken");

        expect(mockUser.user_is_verified).toBe(true);
        expect(mockUser.user_verification_token).toBe(null);
        expect(saveMock).toHaveBeenCalled(); // this uses the mocked user object to call the save method we created, but it does call user.save() in the route - it just calls our mocked function instead of the real one.
        expect(res.status).toBe(302);
        expect(res.headers.location).toMatch(/\/login(\?.*)?$/);
    });

    it("should handle errors gracefully", async () => {
        mockFindOne.mockRejectedValue(new Error("DB failure"));

        const res = await request(app).get("/api/auth/verify/some-token");

        expect(res.status).toBe(500);
        expect(res.body.message).toBe("We had a server issue verifying your account, please try again.");
    });
});

describe("POST /api/auth/login", () => {
    it("should return 400 if email is missing", async () => {
        const res = await request(app)
            .post("/api/auth/login")
            .send({ user_password: "ValidPassword1!" }); // missing email

        expect(res.status).toBe(400);
        expect(res.body.message).toBe('"user_email" is required');
    });

    it("should return 400 code and message if password is missing", async () => {

        const res = await request(app)
            .post("/api/auth/login")
            .send({ user_email: "test@example.com" });

        expect(res.status).toBe(400);
        expect(res.body.message).toBe('"user_password" is required');
    });

    it("should return 400 code if user not found", async () => {
        mockFindOne.mockResolvedValue(null);

        const res = await request(app)
            .post("/api/auth/login")
            .send({ user_email: "test@example.com", user_password: "Test123!" });

        expect(res.status).toBe(400);
        expect(res.body.message).toBe("Email or password is invalid");
    });

    it("should return 400 code if password is invalid", async () => {
        mockFindOne.mockResolvedValue({
            user_email: "test@example.com",
            user_password_hash: "hashedPassword1231!"
        });

        vi.spyOn(bcrypt, "compare").mockResolvedValue(false);

        const res = await request(app)
            .post("/api/auth/login")
            .send({ user_email: "test@example.com", user_password: "wrongPassword1!" });

        expect(res.status).toBe(400);
        expect(res.body.message).toBe("Email or password is invalid");
    });

    it("should log the user in if details are valid", async () => {
        mockFindOne.mockResolvedValue({
            user_id: 1,
            user_email: "test@example.com",
            user_password_hash: "hashedPassword123!",
            user_is_admin: false
        });

        vi.spyOn(bcrypt, "compare").mockResolvedValue(true);
        vi.spyOn(jwt, "sign").mockReturnValue("mocked-token-123");

        const res = await request(app)
            .post("/api/auth/login")
            .send({ user_email: "test@example.com", user_password: "hashedPassword123!" });

        expect(res.status).toBe(200);
        expect(res.body.message).toBe("Login successful");
        expect(res.body.user).toEqual({
            user_id: 1,
            user_email: "test@example.com",
            user_is_admin: false
        });
        expect(res.headers['set-cookie']).toBeDefined();
        expect(res.headers['set-cookie'][0]).toMatch(/token=mocked-token-123/);
    });

    it("should handle errors gracefully", async () => {
        mockFindOne.mockRejectedValue(new Error("DB failure"));

        const res = await request(app)
            .post("/api/auth/login")
            .send({ user_email: "test@example.com", user_password: "test123!" });

        expect(res.status).toBe(500);
        expect(res.body.message).toBe("We had a server issue logging in, please try again.");
    });
});

describe("POST /api/auth/forgot-password", () => {
    it("should return 400 code and message if email is invalid", async () => {
        const res = await request(app)
                .post("/api/auth/forgot-password")
                .send({ user_email: "invalid_email"});

        expect(res.status).toBe(400);
        expect(res.body.message).toBe("Invalid email format.");
    });

    it("should return 200 code if user not found with that email", async () => {
        mockFindOne.mockResolvedValue(null);

        const res = await request(app)
                .post("/api/auth/forgot-password")
                .send({ user_email: "test@example.com"});

        expect(res.status).toBe(200);
        expect(res.body.message).toBe("If this email exists, a reset link has been sent.");
    });

    it("should return 429 code if user attempts too many password resets", async () => {
        const now = new Date();

        const mockUser = {
            user_id: 1,
            user_email: "test@example.com",
            user_reset_request_time: now,
            user_reset_request_count: 4
        }

        mockFindOne.mockResolvedValue(mockUser);

        const res = await request(app)
                .post("/api/auth/forgot-password")
                .send({ user_email: "test@example.com"});

        expect(res.status).toBe(429);
        expect(res.body.message).toBe("Too many password reset requests. Please try again later");
    });

    it("should return 200 code and send the reset email if valid", async () => {
        const now = new Date();
        const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000);

        const mockUser = {
            user_id: 1,
            user_email: "test@example.com",
            user_reset_request_time: twoHoursAgo,
            user_reset_request_count: 1,
            user_password_reset_token: null,
            user_password_reset_expires: null,
            save: vi.fn(),
        }

        //mockFindOne.mockReset();
        mockFindOne.mockResolvedValue(mockUser);
        vi.spyOn(crypto, "randomBytes").mockReturnValue(Buffer.from("mocktoken123"));

        // Global mock for sendResetEmail is needed as we're importing a reference to the function.
        // Without the global mock, the function will run normally during the test
        sendResetEmail.mockResolvedValue();

        const res = await request(app)
                .post("/api/auth/forgot-password")
                .send({ user_email: "test@example.com"});

        expect(res.status).toBe(200);
        expect(res.body.message).toBe("If this email exists, a reset link has been sent.");
        expect(sendResetEmail).toHaveBeenCalled();
        expect(mockUser.save).toHaveBeenCalled();
    });

    it("should return 500 code and handle errors gracefully", async () => {
        const now = new Date();

        const mockUser = {
            user_id: 1,
            user_email: "test@example.com",
            user_reset_request_time: now,
            user_reset_request_count: 1,
            save: vi.fn(),
        }

        mockFindOne.mockResolvedValue(mockUser);
        vi.spyOn(crypto, "randomBytes").mockReturnValue(Buffer.from("mocktoken123"));

        sendResetEmail.mockRejectedValue(new Error("Email service error"));

        const res = await request(app)
                .post("/api/auth/forgot-password")
                .send({ user_email: "test@example.com"});

        expect(res.status).toBe(500);
        expect(res.body.message).toBe("We had a server issue with forgot password. Please try again.");
        expect(sendResetEmail).toHaveBeenCalled();
    });

});

describe("POST /api/auth/reset-password/:token", () => {
    it("should return 400 code and message if password is invalid", async () => {
        const res = await request(app)
                .post("/api/auth/reset-password/fake-token-123")
                .send({ newPassword: "invalid_password"});

        expect(res.status).toBe(400);
        expect(res.body.message).toBe("Invalid password, must be at least 8 characters long, and include uppercase, lowercase, a number, and a special character.");
    });

    it("should return 400 code if user is not found", async () => {
        mockFindOne.mockResolvedValue(null);

        const res = await request(app)
                .post("/api/auth/reset-password/fake-token-123")
                .send({ newPassword: "Valid_password1!"});

        expect(res.status).toBe(400);
        expect(res.body.message).toBe("Invalid or expired token.");
    });

    it("should return 400 code if token is expired", async () => {
        const now = new Date();
        const tokenExpiresTime = new Date(now.getTime() - 60 * 60 * 1000);

        const mockUser = {
            user_id: 1,
            user_email: "test@example.com",
            user_password_reset_expires: tokenExpiresTime
        };

        mockFindOne.mockResolvedValue(mockUser);

        const res = await request(app)
                .post("/api/auth/reset-password/fake-token-123")
                .send({ newPassword: "Valid_password1!"});

        expect(res.status).toBe(400);
        expect(res.body.message).toBe("Token has expired.");
    });

    it("should return 200 code if password updates successfully", async () => {
        const now = new Date();
        const tokenExpiresTime = new Date(now.getTime() + 60 * 60 * 1000);

        const mockUser = {
            user_id: 1,
            user_email: "test@example.com",
            user_password_reset_expires: tokenExpiresTime,
            save: vi.fn().mockResolvedValue(),
        };

        mockFindOne.mockResolvedValue(mockUser);
        bcrypt.hash.mockResolvedValueOnce("fake_hashed_password");

        const res = await request(app)
                .post("/api/auth/reset-password/fake-token-123")
                .send({ newPassword: "Valid_password1!"});

        expect(res.status).toBe(200);
        expect(res.body.message).toBe("Password has been successfully reset.");

        expect(bcrypt.hash).toHaveBeenCalledWith("Valid_password1!", 10);
        expect(mockUser.user_password_hash).toBe("fake_hashed_password");
        expect(mockUser.user_password_reset_token).toBeNull();
        expect(mockUser.user_password_reset_expires).toBeNull();
        expect(mockUser.save).toHaveBeenCalled();
    });

    it("should return 500 code and handle errors gracefully", async () => {
        const now = new Date();
        const tokenExpiresTime = new Date(now.getTime() + 60 * 60 * 1000);

        const mockUser = {
            user_id: 1,
            user_email: "test@example.com",
            user_password_reset_expires: tokenExpiresTime,
            save: vi.fn().mockResolvedValue(),
        };

        mockFindOne.mockResolvedValue(mockUser);
        bcrypt.hash.mockRejectedValue(new Error("Error hashing password"));

        const res = await request(app)
                .post("/api/auth/reset-password/fake-token-123")
                .send({ newPassword: "Valid_password1!"});

        expect(res.status).toBe(500);
        expect(res.body.message).toBe("We had a server issue resetting your password. Please try again.");

        expect(bcrypt.hash).toHaveBeenCalledWith("Valid_password1!", 10);
    });

});

describe("POST /api/auth/logout", () => {
    it("should clear the auth cookie and return 200", async () => {
        const res = await request(app)
            .post("/api/auth/logout")
            .set("Cookie", ["token=validToken123"]);

        expect(res.status).toBe(200);
        expect(res.body.message).toBe("Logged out successfully!");
        expect(res.headers["set-cookie"]).toBeDefined();
        expect(res.headers["set-cookie"][0]).toMatch(/token=;/); // token is cleared
    });
});

