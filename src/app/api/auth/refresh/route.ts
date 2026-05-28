import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { errorResponse, ApiError } from "@/server/api/errors";
import { refresh } from "@/server/auth/service";

export async function POST() {
  try {
    const cookieStore = await cookies();
    const refreshToken = cookieStore.get("refresh_token")?.value;
    if (!refreshToken) {
      throw new ApiError("Session expired.", 401, "SESSION_EXPIRED");
    }

    const session = await refresh(refreshToken);
    cookieStore.set("access_token", session.accessToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7
    });

    return NextResponse.json({ user: session.user });
  } catch (error) {
    return errorResponse(error);
  }
}
