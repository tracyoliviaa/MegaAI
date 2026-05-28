import { NextResponse } from "next/server";
import { ZodError } from "zod";

export class ApiError extends Error {
  constructor(
    message: string,
    public status = 400,
    public code?: string,
    public details?: unknown
  ) {
    super(message);
  }
}

export function errorResponse(error: unknown) {
  if (error instanceof ApiError) {
    return NextResponse.json(
      { error: error.message, code: error.code, details: error.details },
      { status: error.status }
    );
  }

  if (error instanceof ZodError) {
    return NextResponse.json(
      { error: "Invalid request.", code: "VALIDATION_ERROR", details: error.flatten() },
      { status: 422 }
    );
  }

  console.error(error);
  return NextResponse.json(
    { error: "Unexpected server error.", code: "INTERNAL_SERVER_ERROR" },
    { status: 500 }
  );
}
