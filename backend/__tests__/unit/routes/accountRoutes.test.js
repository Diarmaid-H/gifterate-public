import { describe, test, expect, vi, beforeEach, afterEach, afterAll } from "vitest";
import { mockFindOne, mockCreate, mockUpdate, mockDb } from "../../../__mocks__/mockDb.js";
import request from "supertest";
import app from "../../../server.js";
import bcrypt from "bcryptjs";

vi.mock("../../../models/index.js", () => mockDb);

vi.mock("../../../middleware/authMiddleware.js", () => ({
    default: (req, res, next) => {
        req.user = { user_id: 1 };
        next();
    }
}));

vi.mock("bcryptjs", () => ({
  default: {
    hash: vi.fn(),
    compare: vi.fn()
  }
}));

beforeEach(() => {
    vi.clearAllMocks();
});

afterAll(() => {
  vi.resetAllMocks();
});

describe("GET /api/account", () => {
    it("should return 400 if user not found", async () => {
        mockFindOne.mockResolvedValue(null);

        const res = await request(app)
            .get("/api/account");
        
        expect(res.status).toBe(400);
        expect(res.body.message).toBe("User not found");
    });

    it("should return the user if found", async () => {
        const user = { user_id: 1, user_email: "test@example.com" };

        mockFindOne.mockResolvedValue(user);

        const res = await request(app)
            .get("/api/account");
        
        expect(res.status).toBe(200);
        expect(res.body).toEqual(user);
    });

    it("should handle errors gracefully", async () => {
        mockFindOne.mockRejectedValue(new Error("Server error"));

        const res = await request(app)
            .get("/api/account");
        
        expect(res.status).toBe(500);
        expect(res.body).toEqual({ message: "We had a server issue finding your account, please try again." });
    });
});

describe("PUT /api/account/name", () => {
    it("should return 400 if name is missing or invalid", async () => {
        const res = await request(app)
          .put("/api/account/name")
          .send({});
      
        expect(res.status).toBe(400);
        expect(res.body.message).toBe("Invalid name provided.");
    });

    it("should return 400 if user is not found", async () => {
        mockFindOne.mockResolvedValue(null);

        const res = await request(app)
            .put("/api/account/name")
            .send({ user_name: "TestName" });
        
        expect(res.status).toBe(400);
        expect(res.body.message).toBe("We had an issue updating your name, please try again.");
    });

    it("should update the name and return the name if valid", async () => {
        const saveMock = vi.fn();
        mockFindOne.mockResolvedValue({ 
            user_name: "TestName",
            save: saveMock
        });

        const res = await request(app)
            .put("/api/account/name")
            .send({ user_name: "TestName" });

        expect(res.status).toBe(200);
        expect(res.body.message).toBe("Name updated successfully ");
        expect(res.body.user_name).toBe("TestName");
        expect(saveMock).toHaveBeenCalledTimes(1);
    });

    it("should handle errors gracefully", async () => {
        mockFindOne.mockRejectedValue(new Error("Server error"));

        const res = await request(app)
            .put("/api/account/name")
            .send({ user_name: "TestName" });

        expect(res.status).toBe(500);
        expect(res.body.message).toBe("We had a server issue updating your name, please try again.");
    });
});

describe("PUT /api/account/email", () => {
    it("should return 400 if email is missing or invalid", async () => {
        const res = await request(app)
          .put("/api/account/email")
          .send({});
      
        expect(res.status).toBe(400);
        expect(res.body.message).toBe("Invalid email provided.");
    });

    it("should return 400 if user is not found", async () => {
        mockFindOne.mockResolvedValue(null);

        const res = await request(app)
            .put("/api/account/email")
            .send({ user_email: "test@example.com" });
        
        expect(res.status).toBe(400);
        expect(res.body.message).toBe("We had an issue updating your email, please try again.");
    });

    it("should update the email and return the name if valid", async () => {
        const saveMock = vi.fn();
        mockFindOne
         .mockResolvedValueOnce(null)
         .mockResolvedValueOnce({ 
            user_email: "test@example.com",
            save: saveMock
        });

        const res = await request(app)
            .put("/api/account/email")
            .send({ user_email: "test@example.com" });

        expect(res.status).toBe(200);
        expect(res.body.message).toBe("Verification email sent to your new address. Please confirm to complete the update.");
        expect(res.body.user_email).toBe("test@example.com");
        expect(saveMock).toHaveBeenCalledTimes(1);
    });

    it("should return 400 if email is already taken by another user", async () => {
        // First call returns existing user with that email (i.e. someone else already uses this email)
        // Second call would normally return the current user, but won't be reached due to early return
        mockFindOne
            .mockResolvedValueOnce({ user_id: 2, user_email: "test@example.com" }); // simulate existing user

        const res = await request(app)
            .put("/api/account/email")
            .send({ user_email: "test@example.com" });

        expect(res.status).toBe(400);
        expect(res.body.message).toBe("Cannot update to this email address.");
    });

    it("should reject email update for Google user (password_hash is null)", async () => {
        mockFindOne
            .mockResolvedValueOnce(null)
            .mockResolvedValueOnce({
                user_id: 1,
                user_email: "newtest@example.com",
                user_is_verified: true,
                user_password_hash: null,
                user_is_google_user: true,
            });

        const res = await request(app)
            .put("/api/account/email")
            .set("Cookie", ["token=test-token"])
            .send({ user_email: "newemail1@example.com" });

        expect(res.statusCode).toBe(403);
        expect(res.body.message).toBe(
            "This email is linked to your Google account and cannot be changed."
        );
    });

    it("should handle errors gracefully", async () => {
        mockFindOne.mockRejectedValue(new Error("Server error"));

        const res = await request(app)
            .put("/api/account/email")
            .send({ user_email: "test@example.com" });

        expect(res.status).toBe(500);
        expect(res.body.message).toBe("We had a server issue updating your email, please try again.");
    });
});

describe("GET /api/account/verify-new-email/:token", () => {
    it("should return 400 if no user or no temp email is found", async () => {
        mockFindOne.mockResolvedValue(null);

        const res = await request(app)
            .get("/api/account/verify-new-email/fake-token");

        expect(res.status).toBe(400);
        expect(res.body.message).toBe("Invalid or expired verification link.");
    });

    it("should verify and update the email if token is valid", async () => {
        const saveMock = vi.fn();
        const user = {
            user_email: "old@example.com",
            user_temp_email: "new@example.com",
            user_verification_token: "fake-token",
            user_is_verified: false,
            save: saveMock
        };

        mockFindOne.mockResolvedValue(user);

        const res = await request(app)
            .get("/api/account/verify-new-email/fake-token");

        expect(res.status).toBe(302); // because of redirect
        expect(res.headers.location).toBe("http://localhost:5173/account?email_verified=true");

        expect(user.user_email).toBe("new@example.com");
        expect(user.user_temp_email).toBe(null);
        expect(user.user_is_verified).toBe(true);
        expect(user.user_verification_token).toBe(null);
        expect(saveMock).toHaveBeenCalledTimes(1);
    });

    it("should handle errors gracefully", async () => {
        mockFindOne.mockRejectedValue(new Error("Server error"));

        const res = await request(app)
            .get("/api/account/verify-new-email/fake-token");

        expect(res.status).toBe(500);
        expect(res.body.message).toBe("We had a server issue verifying your new email, please try again.");
    });
});


describe("PUT /api/account/password", () => {
    it("should return 400 if currentPassword, newPassword, or confirmPassword is missing", async () => {
        const res = await request(app)
        .put("/api/account/password")
        .send({}); // no fields

        expect(res.status).toBe(400);
        expect(res.body.message).toBe(`"currentPassword" is required`); // or whatever Joi returns
    });

    it("should return 400 if user is not found", async () => {
        mockFindOne.mockResolvedValue(null);

        const res = await request(app)
            .put("/api/account/password")
            .send({
                currentPassword: "OldPassword123!",
                newPassword: "NewPassword123!"
            });
        
        expect(res.status).toBe(400);
        expect(res.body.message).toBe("We had an issue updating your password, please try again.");
    });

    it("should return 401 if current password is incorrect", async () => {
        mockFindOne.mockResolvedValue({user_password_hash: "hashedOldPassword"});
        vi.spyOn(bcrypt, "compare").mockResolvedValue(false); // simulate password mismatch

        const res = await request(app)
        .put("/api/account/password")
        .send({
            currentPassword: "WrongPassword123!",
            newPassword: "NewPassword123!"
        });

        expect(res.status).toBe(401);
        expect(res.body.message).toBe("Current password is incorrect");
    });

    it("should return 400 if new password is the same as the current password", async () => {
        mockFindOne.mockResolvedValue({
        user_password_hash: "hashedOldPassword"
        });
        vi.spyOn(bcrypt, "compare")
            .mockResolvedValueOnce(true) // current password matches
            .mockResolvedValueOnce(true); // new password matches old password

        const res = await request(app)
        .put("/api/account/password")
        .send({
            currentPassword: "OldPassword123!",
            newPassword: "OldPassword123!"
        });

        expect(res.status).toBe(400);
        expect(res.body.message).toBe("New password cannot be the same as the old one");
    });

    it("should update the password if valid", async () => {
        const saveMock = vi.fn();

        mockFindOne.mockResolvedValue({
            user_password_hash: "hashedOldPassword",
            save: saveMock
        });

        vi.spyOn(bcrypt, "compare")
            .mockResolvedValueOnce(true) // current password matches
            .mockResolvedValueOnce(false); // new password is different

        vi.spyOn(bcrypt, "hash").mockResolvedValue("hashedNewPassword");

        const res = await request(app)
        .put("/api/account/password")
        .send({
            currentPassword: "OldPassword123!",
            newPassword: "NewPassword123!"
        });

        expect(res.status).toBe(201);
        expect(res.body.message).toBe("Password updated successfully!");
        expect(saveMock).toHaveBeenCalledTimes(1);
    });

    it("should handle errors gracefully", async () => {
        mockFindOne.mockRejectedValue(new Error("Server error"));

        const res = await request(app)
            .put("/api/account/password")
            .send({ 
                currentPassword: "OldPassword123!",
                newPassword: "NewPassword123!"
            });

        expect(res.status).toBe(500);
        expect(res.body.message).toBe("We had a server issue updating your password, please try again.");
    });
});

describe("DELETE /api/account/delete", () => {
    it("should return 400 if user is not found", async () => {
        mockFindOne.mockResolvedValue(null);

        const res = await request(app)
            .delete("/api/account/delete");
        
        expect(res.status).toBe(400);
        expect(res.body.message).toBe("We had an issue deleting your account, please try again.");
    });

    it("should delete the account if valid", async () => {
        const destroyMock = vi.fn();

        mockFindOne.mockResolvedValue({ 
            user_password_hash: "oldHashedPassword",
            destroy: destroyMock
        });

        const res = await request(app)
            .delete("/api/account/delete");

        expect(res.status).toBe(200);
        expect(res.body.message).toBe("Account deleted successfully!");
        expect(destroyMock).toHaveBeenCalledTimes(1);
    });

    it("should handle errors gracefully", async () => {
        mockFindOne.mockRejectedValue(new Error("Server error"));

        const res = await request(app)
            .delete("/api/account/delete");

        expect(res.status).toBe(500);
        expect(res.body.message).toBe("We had a server issue deleting your account, please try again.");
    });
});