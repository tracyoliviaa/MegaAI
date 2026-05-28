import { NextResponse } from "next/server";
import { errorResponse } from "@/server/api/errors";
import { requireProUser } from "@/server/auth/guards";
import { getDocumentStatus } from "@/server/knowledge/service";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    const user = await requireProUser();
    const { id } = await context.params;
    const document = await getDocumentStatus(user.id, id);
    return NextResponse.json(document);
  } catch (error) {
    return errorResponse(error);
  }
}
