import "server-only";
import { cookies } from "next/headers";
import { ApiError } from "@/server/api/errors";
import { findUserById } from "@/server/auth/service";
import { verifyAccessToken } from "@/server/auth/tokens";
import { toPublicUser } from "@/server/auth/types";

export async function requireUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;
  if (!token) {
    throw new ApiError("Authentication required.", 401, "AUTH_REQUIRED");
  }

  try {
    const payload = await verifyAccessToken(token);
    const user = await findUserById(payload.sub);
    if (!user) {
      throw new ApiError("Authentication required.", 401, "AUTH_REQUIRED");
    }
    return toPublicUser(user);
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError("Session expired.", 401, "TOKEN_EXPIRED");
  }
}

export async function requireProUser() {
  const user = await requireUser();
  if (user.plan !== "pro") {
    throw new ApiError("Pro plan required.", 403, "PRO_REQUIRED");
  }
  return user;
}
