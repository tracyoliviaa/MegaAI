import { NextResponse } from "next/server";
import { ApiError, errorResponse } from "@/server/api/errors";
import { requireProUser } from "@/server/auth/guards";
import { ingestPdf } from "@/server/knowledge/service";

export async function POST(request: Request) {
  try {
    const user = await requireProUser();
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      throw new ApiError("PDF file is required.", 400, "FILE_REQUIRED");
    }

    const document = await ingestPdf(user.id, file);
    return NextResponse.json({ message: "Document processed.", document }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
