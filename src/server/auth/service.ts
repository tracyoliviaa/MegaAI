import "server-only";
import { z } from "zod";
import { ApiError } from "@/server/api/errors";
import { one, query } from "@/server/db/pool";
import { hashPassword, verifyPassword } from "@/server/auth/password";
import { createAccessToken, createRefreshToken, refreshTokenExpiry } from "@/server/auth/tokens";
import { toPublicUser, type UserRecord } from "@/server/auth/types";

export const registerSchema = z.object({
  email: z.string().email().transform((email) => email.toLowerCase()),
  password: z.string().min(8),
  name: z.string().min(1).max(80).optional()
});

export const loginSchema = z.object({
  email: z.string().email().transform((email) => email.toLowerCase()),
  password: z.string().min(1)
});

export async function register(input: z.infer<typeof registerSchema>) {
  const existing = await one<{ id: string }>("select id from users where email = $1", [input.email]);
  if (existing) {
    throw new ApiError("An account with this email already exists.", 409, "EMAIL_EXISTS");
  }

  const passwordHash = await hashPassword(input.password);
  const user = await one<UserRecord>(
    `insert into users (email, password, name)
     values ($1, $2, $3)
     returning *`,
    [input.email, passwordHash, input.name ?? null]
  );

  if (!user) {
    throw new ApiError("Could not create account.", 500, "REGISTER_FAILED");
  }

  return createSession(user);
}

export async function login(input: z.infer<typeof loginSchema>) {
  const user = await one<UserRecord>("select * from users where email = $1", [input.email]);
  if (!user || !(await verifyPassword(input.password, user.password))) {
    throw new ApiError("Invalid email or password.", 401, "INVALID_CREDENTIALS");
  }

  return createSession(user);
}

export async function refresh(refreshToken: string) {
  const row = await one<UserRecord>(
    `select users.*
       from refresh_tokens
       join users on users.id = refresh_tokens.user_id
      where refresh_tokens.token = $1
        and refresh_tokens.expires_at > now()`,
    [refreshToken]
  );

  if (!row) {
    throw new ApiError("Session expired.", 401, "SESSION_EXPIRED");
  }

  const accessToken = await createAccessToken({
    sub: row.id,
    email: row.email,
    plan: row.plan
  });

  return { user: toPublicUser(row), accessToken };
}

export async function revokeRefreshToken(refreshToken: string) {
  await query("delete from refresh_tokens where token = $1", [refreshToken]);
}

export async function findUserById(id: string) {
  return one<UserRecord>("select * from users where id = $1", [id]);
}

async function createSession(user: UserRecord) {
  const accessToken = await createAccessToken({
    sub: user.id,
    email: user.email,
    plan: user.plan
  });
  const refreshToken = createRefreshToken();

  await query(
    `insert into refresh_tokens (user_id, token, expires_at)
     values ($1, $2, $3)`,
    [user.id, refreshToken, refreshTokenExpiry()]
  );

  return { user: toPublicUser(user), accessToken, refreshToken };
}
