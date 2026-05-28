import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { randomUUID } from "node:crypto";
import { requireEnv } from "@/server/config/env";

export type AccessTokenPayload = {
  sub: string;
  email: string;
  plan: "free" | "pro";
};

export async function createAccessToken(payload: AccessTokenPayload) {
  return new SignJWT({ email: payload.email, plan: payload.plan })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(accessSecret());
}

export async function verifyAccessToken(token: string) {
  const verified = await jwtVerify(token, accessSecret());
  return {
    sub: verified.payload.sub as string,
    email: verified.payload.email as string,
    plan: verified.payload.plan as "free" | "pro"
  };
}

export function createRefreshToken() {
  return randomUUID();
}

export function refreshTokenExpiry() {
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 30);
  return expiresAt;
}

function accessSecret() {
  return new TextEncoder().encode(requireEnv("JWT_SECRET"));
}
