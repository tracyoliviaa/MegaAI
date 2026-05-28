import { NextResponse } from "next/server";
import { z } from "zod";
import { errorResponse } from "@/server/api/errors";
import { requireUser } from "@/server/auth/guards";
import { createCheckoutSession } from "@/server/billing/stripe";

const checkoutSchema = z.object({
  plan: z.enum(["monthly", "yearly"])
});

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const input = checkoutSchema.parse(await request.json());
    const session = await createCheckoutSession(user, input.plan);
    return NextResponse.json(session);
  } catch (error) {
    return errorResponse(error);
  }
}
