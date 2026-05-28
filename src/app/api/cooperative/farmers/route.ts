import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { requireCooperativeAdminScope } from "@/lib/rbac";
import {
  createCooperativeFarmer,
  listCooperativeFarmers,
} from "@/lib/services/farmer.service";
import { parseCreateFarmerInput } from "@/lib/validations/farmer";
import { handleApiError } from "@/lib/http";

export async function GET(request: Request) {
  try {
    const auth = requireAuth(request, ["cooperative_admin"]);
    if (auth.errorResponse) return auth.errorResponse;

    const scope = await requireCooperativeAdminScope(auth.user);
    if (scope.errorResponse) return scope.errorResponse;

    const farmers = await listCooperativeFarmers(scope.cooperative!.id);
    return NextResponse.json({ farmers });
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

    const input = parseCreateFarmerInput(await request.json());
    const farmer = await createCooperativeFarmer(scope.cooperative!.id, input);

    return NextResponse.json({ message: "Tạo nông dân thành công", farmer }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
