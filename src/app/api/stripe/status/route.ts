import { NextResponse } from "next/server";
import { errorResponse } from "@/server/api/errors";
import { requireUser } from "@/server/auth/guards";

export async function GET() {
  try {
    const user = await requireUser();
    return NextResponse.json({ plan: user.plan, isPro: user.plan === "pro" });
  } catch (error) {
    return errorResponse(error);
  }
}
