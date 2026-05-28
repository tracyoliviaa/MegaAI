import { NextResponse } from "next/server";
import { z } from "zod";
import { errorResponse } from "@/server/api/errors";
import { requireProUser } from "@/server/auth/guards";
import { searchKnowledgeContext } from "@/server/knowledge/service";

const searchSchema = z.object({
  query: z.string().min(3).max(1000)
});

export async function POST(request: Request) {
  try {
    const user = await requireProUser();
    const input = searchSchema.parse(await request.json());
    const context = await searchKnowledgeContext(user.id, input.query);
    return NextResponse.json({ context });
  } catch (error) {
    return errorResponse(error);
  }
}
