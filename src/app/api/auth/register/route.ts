import { NextResponse } from "next/server";
import { errorResponse } from "@/server/api/errors";
import { register, registerSchema } from "@/server/auth/service";
import { setAuthCookies } from "@/server/auth/cookies";

export async function POST(request: Request) {
  try {
    const input = registerSchema.parse(await request.json());
    const session = await register(input);
    await setAuthCookies(session.accessToken, session.refreshToken);
    return NextResponse.json({ user: session.user });
  } catch (error) {
    return errorResponse(error);
  }
}
