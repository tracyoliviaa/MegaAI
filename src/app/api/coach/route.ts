import { NextResponse } from "next/server";
import { z } from "zod";
import { errorResponse } from "@/server/api/errors";
import { requireUser } from "@/server/auth/guards";
import { createCoachReply } from "@/server/ai/coach";

const coachSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(4000)
      })
    )
    .min(1)
    .max(40)
});

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const input = coachSchema.parse(await request.json());
    const reply = await createCoachReply(user.id, input.messages);
    return NextResponse.json(reply);
  } catch (error) {
    return errorResponse(error);
  }
}
