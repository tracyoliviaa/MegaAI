import { NextResponse } from "next/server";
import { errorResponse } from "@/server/api/errors";
import { requireProUser } from "@/server/auth/guards";
import { listDocuments } from "@/server/knowledge/service";

export async function GET() {
  try {
    const user = await requireProUser();
    const documents = await listDocuments(user.id);
    return NextResponse.json({ documents });
  } catch (error) {
    return errorResponse(error);
  }
}
