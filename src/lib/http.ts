import { NextResponse } from "next/server";
import { ValidationError } from "@/lib/validations/assert";

export function handleApiError(error: unknown) {
  if (error instanceof ValidationError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }

  if (error instanceof Error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ error: "Có lỗi không xác định xảy ra." }, { status: 500 });
}
