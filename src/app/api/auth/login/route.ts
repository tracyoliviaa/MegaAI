import { NextResponse } from "next/server";
import { errorResponse } from "@/server/api/errors";
import { login, loginSchema } from "@/server/auth/service";
import { setAuthCookies } from "@/server/auth/cookies";

export async function POST(request: Request) {
  try {
    const input = loginSchema.parse(await request.json());
    const session = await login(input);
    await setAuthCookies(session.accessToken, session.refreshToken);
    return NextResponse.json({ user: session.user });
  } catch (error) {
    return errorResponse(error);
  }
}
