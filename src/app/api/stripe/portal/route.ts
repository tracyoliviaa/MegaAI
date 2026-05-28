import { NextResponse } from "next/server";
import { errorResponse } from "@/server/api/errors";
import { requireUser } from "@/server/auth/guards";
import { createPortalSession } from "@/server/billing/stripe";

export async function POST() {
  try {
    const user = await requireUser();
    const session = await createPortalSession(user);
    return NextResponse.json(session);
  } catch (error) {
    return errorResponse(error);
  }
}
