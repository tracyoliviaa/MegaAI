import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";
import { env } from "../config/env.js";

const demoUsers = new Map();

export async function registerUser({ email, password, name }) {
  const normalizedEmail = email.toLowerCase();
  if (demoUsers.has(normalizedEmail)) {
    const error = new Error("An account with this email already exists.");
    error.status = 409;
    error.code = "EMAIL_EXISTS";
    throw error;
  }

  const user = {
    id: randomUUID(),
    email: normalizedEmail,
    name: name || null,
    plan: "free",
    passwordHash: await bcrypt.hash(password, 12)
  };
  demoUsers.set(normalizedEmail, user);
  return createSession(user);
}

export async function loginUser({ email, password }) {
  const user = demoUsers.get(email.toLowerCase());
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    const error = new Error("Invalid email or password.");
    error.status = 401;
    error.code = "INVALID_CREDENTIALS";
    throw error;
  }

  return createSession(user);
}

function createSession(user) {
  const publicUser = {
    id: user.id,
    email: user.email,
    name: user.name,
    plan: user.plan
  };
  const accessToken = jwt.sign(publicUser, env.JWT_SECRET, { expiresIn: "7d", subject: user.id });
  return {
    user: publicUser,
    accessToken,
    refreshToken: randomUUID()
  };
}
