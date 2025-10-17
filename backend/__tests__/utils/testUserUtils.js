// Ensure this saves to test db, and not real db.

import { getDb } from "../../models/index.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import crypto from "crypto";

export async function createTestUserAndToken(overrides = {}) {
  const { User } = await getDb();

  const plainPassword = overrides.plaintextPassword || "Test1234!";
  const hashedPassword = await bcrypt.hash(plainPassword, 10);

  const testUser = await User.create({
    //user_email: "test@example.com",
    user_email: overrides.user_email || `test+${crypto.randomUUID()}@example.com`,
    user_password_hash: hashedPassword,
    user_is_verified: true,
    user_verification_token: null,
    ...overrides,
  });

  const token = jwt.sign(
    { user_id: testUser.user_id, user_email: testUser.user_email },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );

  return { testUser: { ...testUser.dataValues, plaintextPassword: plainPassword }, token };
}
