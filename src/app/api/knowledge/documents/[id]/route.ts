import { NextResponse } from "next/server";
import { errorResponse } from "@/server/api/errors";
import { requireProUser } from "@/server/auth/guards";
import { deleteDocument } from "@/server/knowledge/service";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const user = await requireProUser();
    const { id } = await context.params;
    await deleteDocument(user.id, id);
    return NextResponse.json({ message: "Document deleted." });
  } catch (error) {
    return errorResponse(error);
  }
}
