import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { clearAuthCookies } from "@/server/auth/cookies";
import { revokeRefreshToken } from "@/server/auth/service";

export async function POST() {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get("refresh_token")?.value;
  if (refreshToken) {
    await revokeRefreshToken(refreshToken);
  }
  await clearAuthCookies();
  return NextResponse.redirect(new URL("/", process.env.APP_URL ?? "http://localhost:3000"), 303);
}
