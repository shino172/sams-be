import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { requireCooperativeAdminScope } from "@/lib/rbac";
import {
  createCooperativeField,
  listCooperativeFields,
} from "@/lib/services/field.service";
import { parseCreateFieldInput } from "@/lib/validations/field";
import { handleApiError } from "@/lib/http";

export async function GET(request: Request) {
  try {
    const auth = requireAuth(request, ["cooperative_admin"]);
    if (auth.errorResponse) return auth.errorResponse;

    const scope = await requireCooperativeAdminScope(auth.user);
    if (scope.errorResponse) return scope.errorResponse;

    const fields = await listCooperativeFields(scope.cooperative!.id);
    return NextResponse.json({ fields });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const auth = requireAuth(request, ["cooperative_admin"]);
    if (auth.errorResponse) return auth.errorResponse;

    const scope = await requireCooperativeAdminScope(auth.user);
    if (scope.errorResponse) return scope.errorResponse;

    const input = parseCreateFieldInput(await request.json());
    const field = await createCooperativeField(scope.cooperative!.id, input);

    return NextResponse.json({ message: "Tạo lô đất thành công", field }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
