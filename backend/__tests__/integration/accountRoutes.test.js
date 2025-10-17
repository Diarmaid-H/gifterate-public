vi.unmock("../../models/index.js");

import request from "supertest";
import app from "../../server.js"; // Your Express app
import { createTestUserAndToken } from "../utils/testUserUtils.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { getDb } from "../../models/index.js";
import { vi } from "vitest";

beforeEach(async () => {
  //const { sequelize } = await getDb();
  //await sequelize.truncate({ cascade: true });
  vi.resetAllMocks();
});

describe("GET /account", () => {
  
    it("should return account data for an authenticated user", async () => {
        const { testUser, token } = await createTestUserAndToken();

        const res = await request(app)
          .get("/api/account")
          .set("Cookie", [`token=${token}`]);

        expect(res.statusCode).toBe(200);
        expect(res.body).toMatchObject({
          user_id: testUser.user_id,
          user_email: testUser.user_email,
          user_name: testUser.user_name,
        });
    });

    it("should return 401 if no token is provided", async () => {
        const res = await request(app).get("/api/account");
        expect(res.statusCode).toBe(401);
        expect(res.body).toMatchObject({ message: "Access denied. No token provided" });
    });

    it("should return 401 for invalid token", async () => {
        const res = await request(app)
            .get("/api/account")
            .set("Cookie", ["token=invalid.token.here"]);

        expect(res.statusCode).toBe(401);
        expect(res.body).toMatchObject({ message: expect.stringContaining("Invalid token ") });
    });    

    it("should return 400 if user is not found in database", async () => {
        const fakeUserId = "00000000-0000-0000-0000-000000000000";
        const token = jwt.sign(
            { user_id: fakeUserId, user_email: "ghost@example.com" },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        const res = await request(app)
            .get("/api/account")
            .set("Cookie", [`token=${token}`]);

        expect(res.statusCode).toBe(400);
        expect(res.body).toMatchObject({ message: "User not found" });
    });

    it("should return 500 if database query fails", async () => {
        const { testUser, token } = await createTestUserAndToken();
        const { User } = await getDb();

        // Simulate error
        vi.spyOn(User, "findOne").mockImplementationOnce(() => {
            throw new Error("Database error");
        });

        const res = await request(app)
            .get("/api/account")
            .set("Cookie", [`token=${token}`]);

        expect(res.statusCode).toBe(500);
        expect(res.body).toMatchObject({ message: "We had a server issue finding your account, please try again." });
    });

});

describe("PUT /api/account/name", () => {
  it("should update the user name if authenticated and valid", async () => {
    const { testUser, token } = await createTestUserAndToken();

    const res = await request(app)
      .put("/api/account/name")
      .set("Cookie", [`token=${token}`])
      .send({ user_name: "Newname" });

    expect(res.statusCode).toBe(200);
    expect(res.body).toMatchObject({
      message: "Name updated successfully ",
      user_name: "Newname",
    });
  });

  it("should return 401 if no token is provided", async () => {
    const res = await request(app)
        .put("/api/account/name")
        .send({ user_name: "New Name" });

    expect(res.statusCode).toBe(401);
    expect(res.body.message).toContain("No token provided");
  });

  it("should return 401 if token is invalid", async () => {
    const res = await request(app)
        .put("/api/account/name")
        .set("Cookie", [`token=invalid.token.value`])
        .send({ user_name: "New Name" });

    expect(res.statusCode).toBe(401);
    expect(res.body.message).toContain("Invalid token");
  });

  it("should return 400 if name is missing from request body", async () => {
    const { token } = await createTestUserAndToken();

    const res = await request(app)
            .put("/api/account/name")
            .set("Cookie", [`token=${token}`])
            .send({}); // No name

        expect(res.statusCode).toBe(400);
        expect(res.body.message).toBe("Invalid name provided.");
  });

  it("should return 400 if the user is not found in the database", async () => {
    const { token } = await createTestUserAndToken();

    // Manually delete the user to simulate missing user
    const { User } = await getDb();
    await User.destroy({ where: {} });

    const res = await request(app)
        .put("/api/account/name")
        .set("Cookie", [`token=${token}`])
        .send({ user_name: "Validname" });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe("We had an issue updating your name, please try again.");
  });

  it("should return 500 if an unexpected error occurs", async () => {
    const { token } = await createTestUserAndToken();

    const { User } = await getDb();
    const originalFindOne = User.findOne;
    User.findOne = () => { throw new Error("Unexpected DB failure"); };

    const res = await request(app)
        .put("/api/account/name")
        .set("Cookie", [`token=${token}`])
        .send({ user_name: "Validname" });

    expect(res.statusCode).toBe(500);
    expect(res.body.message).toBe("We had a server issue updating your name, please try again.");

    User.findOne = originalFindOne; // Restore
  });


});

describe("PUT /api/account/email", () => {
  it("should update the user email if authenticated and valid", async () => {
    const { testUser, token } = await createTestUserAndToken();

    const res = await request(app)
      .put("/api/account/email")
      .set("Cookie", [`token=${token}`])
      .send({ user_email: "new_email@example.com" });

    expect(res.statusCode).toBe(200);
    expect(res.body).toMatchObject({
      message: "Verification email sent to your new address. Please confirm to complete the update.",
      user_email: "new_email@example.com",
    });
  });

  it("should return 401 if user is not authenticated", async () => {
    const res = await request(app)
      .put("/api/account/email")
      .send({ user_email: "unauth@example.com" });

    expect(res.statusCode).toBe(401);
    expect(res.body).toHaveProperty("message");
  });

  it("should return 400 if email is missing", async () => {
    const { token } = await createTestUserAndToken();

    const res = await request(app)
      .put("/api/account/email")
      .set("Cookie", [`token=${token}`])
      .send({}); // No email provided

    expect(res.statusCode).toBe(400);
    expect(res.body).toEqual({ message: "Invalid email provided." });
  });

  it("should return 400 if email is invalid format", async () => {
    const { token } = await createTestUserAndToken();

    const res = await request(app)
      .put("/api/account/email")
      .set("Cookie", [`token=${token}`])
      .send({ user_email: "invalid-email" });

    expect(res.statusCode).toBe(400);
    expect(res.body).toEqual({ message: "Invalid email provided." });
  });

  it("should return 400 if user does not exist in DB", async () => {
    const { token, testUser } = await createTestUserAndToken();
    const { User } = await getDb();

    // Delete user from DB to simulate missing user
    await User.destroy({ where: { user_id: testUser.user_id } });

    const res = await request(app)
      .put("/api/account/email")
      .set("Cookie", [`token=${token}`])
      .send({ user_email: "new_email@example.com" });

    expect(res.statusCode).toBe(400);
    expect(res.body).toEqual({ message: "We had an issue updating your email, please try again." });
  });

  it("should return 403 if user is a Google user trying to change email", async () => {
    const { testUser, token } = await createTestUserAndToken({ isGoogleUser: true });

    const { User } = await getDb();
    await User.update(
      { user_password_hash: null }, 
      { where: { user_id: testUser.user_id } }
    );

    const res = await request(app)
      .put("/api/account/email")
      .set("Cookie", [`token=${token}`])
      .send({ user_email: "newemail@example.com" });

    expect(res.statusCode).toBe(403);
    expect(res.body.message).toContain("Google account");
  });

  it("should return 400 if email is already in use", async () => {
    const { token: token1 } = await createTestUserAndToken({ user_email: "email1@example.com" });
    const { testUser: user2, token: token2 } = await createTestUserAndToken({ user_email: "email2@example.com" });

    const res = await request(app)
      .put("/api/account/email")
      .set("Cookie", [`token=${token2}`])
      .send({ user_email: "email1@example.com" });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toContain("Cannot update to this email address");
  });

  it("should return 500 if database error occurs", async () => {
    const { token } = await createTestUserAndToken();

    // Simulate DB failure by mocking User.findOne
    const { User } = await getDb();
    const originalFindOne = User.findOne;
    User.findOne = vi.fn().mockRejectedValue(new Error("DB failure"));

    const res = await request(app)
      .put("/api/account/email")
      .set("Cookie", [`token=${token}`])
      .send({ user_email: "error@example.com" });

    expect(res.statusCode).toBe(500);
    expect(res.body).toEqual({ message: "We had a server issue updating your email, please try again." });

    // Restore the original function
    User.findOne = originalFindOne;
  });
});

describe("GET /api/account/verify-new-email/:token", () => {
  it("should verify and update user email with valid token", async () => {
    const { testUser } = await createTestUserAndToken();
    const { User } = await getDb();

    const verificationToken = "test-token";
    await User.update({
      user_verification_token: verificationToken,
      user_temp_email: "verified@example.com",
    }, { where: { user_id: testUser.user_id } });

    const res = await request(app).get(`/api/account/verify-new-email/${verificationToken}`);

    expect(res.statusCode).toBe(302); // Redirect
    expect(res.headers.location).toBe("http://localhost:5173/account?email_verified=true");

    const updatedUser = await User.findByPk(testUser.user_id);
    expect(updatedUser.user_email).toBe("verified@example.com");
  });

  it("should return 400 if token is invalid", async () => {
    const res = await request(app).get(`/api/account/verify-new-email/invalid-token`);

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toContain("Invalid or expired verification link");
  });

  it("should return 500 if a server error occurs during email verification", async () => {
    const { testUser } = await createTestUserAndToken();
    const { User } = await getDb();

    const verificationToken = "test-error-token";

    // Set the token and temp email for the test user
    await User.update({
      user_verification_token: verificationToken,
      user_temp_email: "newemail@example.com",
    }, { where: { user_id: testUser.user_id } });

    // Simulate DB failure
    const originalFindOne = User.findOne;
    User.findOne = vi.fn().mockRejectedValue(new Error("Simulated DB failure"));

    const res = await request(app).get(`/api/account/verify-new-email/${verificationToken}`);

    expect(res.statusCode).toBe(500);
    expect(res.body).toEqual({ message: "We had a server issue verifying your new email, please try again." });

    // Restore original method
    User.findOne = originalFindOne;
  });
});

describe("PUT /api/account/password", () => {
  it("should update the user password if authenticated and valid", async () => {
    const { testUser, token } = await createTestUserAndToken();

    const res = await request(app)
      .put("/api/account/password")
      .set("Cookie", [`token=${token}`])
      .send({
        currentPassword: testUser.plaintextPassword,
        newPassword: "New_Password1!"
      });

    expect(res.statusCode).toBe(201);
    expect(res.body).toMatchObject({
      message: `Password updated successfully!`,
    });
  });

  it("should return 401 if user is not authenticated", async () => {
    const { testUser, token } = await createTestUserAndToken();
    const res = await request(app)
      .put("/api/account/password")
      .send({
        currentPassword: testUser.plaintextPassword,
        newPassword: "New_Password1!"
      });

    expect(res.statusCode).toBe(401);
    expect(res.body).toHaveProperty("message");
  });

  it("should return 400 if password is missing", async () => {
    const { token } = await createTestUserAndToken();

    const res = await request(app)
      .put("/api/account/password")
      .set("Cookie", [`token=${token}`])
      .send({});

    expect(res.statusCode).toBe(400);
    expect(res.body).toEqual({ message: "\"currentPassword\" is required" });
  });

  it("should return 400 if password is invalid format", async () => {
    const { token, testUser } = await createTestUserAndToken();

    const res = await request(app)
      .put("/api/account/password")
      .set("Cookie", [`token=${token}`])
      .send({
        currentPassword: testUser.plaintextPassword,
        newPassword: "123"
      });

    expect(res.statusCode).toBe(400);
    expect(res.body).toEqual({ message: "Password must be at least 8 characters long." });
  });

  it("should return 400 if user does not exist in DB", async () => {
    const { token, testUser } = await createTestUserAndToken();
    const { User } = await getDb();

    await User.destroy({ where: { user_id: testUser.user_id } });

    const res = await request(app)
      .put("/api/account/password")
      .set("Cookie", [`token=${token}`])
      .send({
        currentPassword: testUser.plaintextPassword,
        newPassword: "New_Password1!"
      });

    expect(res.statusCode).toBe(400);
    expect(res.body).toEqual({ message: "We had an issue updating your password, please try again." });
  });

  it("should return 401 if the current password is incorrect", async () => {
    const { testUser, token } = await createTestUserAndToken();

    const res = await request(app)
      .put("/api/account/password")
      .set("Cookie", [`token=${token}`])
      .send({
        currentPassword: "WrongPassword123!",
        newPassword: "NewSecurePass1!",
      });

    expect(res.statusCode).toBe(401);
    expect(res.body).toEqual({ message: "Current password is incorrect" });
  });

  it("should return 400 if new password is the same as the old one", async () => {
    const { token, testUser } = await createTestUserAndToken();

    const res = await request(app)
      .put("/api/account/password")
      .set("Cookie", [`token=${token}`])
      .send({
        currentPassword: testUser.plaintextPassword,
        newPassword: testUser.plaintextPassword
      });

    expect(res.statusCode).toBe(400);
    expect(res.body).toEqual({ message: "New password cannot be the same as the old one" });
  });

  it("should return 500 if database throws an error", async () => {
    const { token, testUser } = await createTestUserAndToken();
    const { User } = await getDb();

    const originalFindOne = User.findOne;
    User.findOne = vi.fn().mockRejectedValue(new Error("DB error"));

    const res = await request(app)
        .put("/api/account/password")
        .set("Cookie", [`token=${token}`])
        .send({
          currentPassword: testUser.plaintextPassword,
          newPassword: "New_Password1!"
        });

    expect(res.statusCode).toBe(500);
    expect(res.body).toEqual({ message: "We had a server issue updating your password, please try again." });

    User.findOne = originalFindOne;
  });
});

describe("DELETE /api/account", () => {
  it("should delete the user account if authenticated and valid", async () => {
    const { testUser, token } = await createTestUserAndToken();

    const res = await request(app)
      .delete("/api/account/delete")
      .set("Cookie", [`token=${token}`]);

    expect(res.statusCode).toBe(200);
    expect(res.body).toMatchObject({
      message: `Account deleted successfully!`,
    });
  });

  it("should return 401 if user is not authenticated", async () => {
    const res = await request(app)
      .delete("/api/account/delete");

    expect(res.statusCode).toBe(401);
    expect(res.body).toHaveProperty("message");
  });

  it("should return 400 if user does not exist in the database", async () => {
    const { token, testUser } = await createTestUserAndToken();
    const { User } = await getDb();

    await User.destroy({ where: { user_id: testUser.user_id } }); // simulate already deleted

    const res = await request(app)
      .delete("/api/account/delete")
      .set("Cookie", [`token=${token}`]);

    expect(res.statusCode).toBe(400);
    expect(res.body).toEqual({ message: "We had an issue deleting your account, please try again." });
  });

  it("should return 500 if an internal server error occurs", async () => {
    const { token } = await createTestUserAndToken();
    const { User } = await getDb();

    const originalFindOne = User.findOne;
    User.findOne = vi.fn().mockRejectedValue(new Error("DB failure"));

    const res = await request(app)
      .delete("/api/account/delete")
      .set("Cookie", [`token=${token}`]);

    expect(res.statusCode).toBe(500);
    expect(res.body).toEqual({ message: "We had a server issue deleting your account, please try again." });

    User.findOne = originalFindOne; // restore original method
  });
});
