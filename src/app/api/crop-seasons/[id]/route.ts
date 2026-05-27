import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getFarmerForUser, requireCooperativeAdminScope } from "@/lib/rbac";
import {
  getCropSeasonScope,
  updateCropSeason,
} from "@/lib/services/crop.service";
import { handleApiError } from "@/lib/http";
import { parseUpdateCropSeasonInput } from "@/lib/validations/crop";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = requireAuth(request, ["cooperative_admin", "farmer"]);
    if (auth.errorResponse) return auth.errorResponse;

    const { id } = await params;
    const input = parseUpdateCropSeasonInput(await request.json());
    const season = await getCropSeasonScope(id);

    if (!season) {
      return NextResponse.json({ error: "Vụ mùa không tồn tại" }, { status: 404 });
    }

    if (auth.user.role === "farmer") {
      const farmer = await getFarmerForUser(auth.user.userId);
      if (!farmer || farmer.id !== season.farmerId) {
        return NextResponse.json({ error: "Không có quyền cập nhật vụ mùa này" }, { status: 403 });
      }
    } else {
      const scope = await requireCooperativeAdminScope(auth.user);
      if (scope.errorResponse) return scope.errorResponse;
      if (season.farmer.cooperativeId !== scope.cooperative!.id) {
        return NextResponse.json({ error: "Không có quyền cập nhật vụ mùa này" }, { status: 403 });
      }
    }

    const updated = await updateCropSeason(id, input);
    return NextResponse.json({ message: "Cập nhật vụ mùa thành công", season: updated });
  } catch (error) {
    return handleApiError(error);
  }
}
