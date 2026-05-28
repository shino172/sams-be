import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { requireCooperativeAdminScope } from "@/lib/rbac";
import {
  createCropSeason,
  listCropSeasonsForCooperative,
  listCropSeasonsForFarmer,
} from "@/lib/services/crop.service";
import {
  parseCreateCropSeasonInput,
  parseCropSeasonFilters,
} from "@/lib/validations/crop";
import { handleApiError } from "@/lib/http";

export async function GET(request: Request) {
  try {
    const auth = requireAuth(request, ["cooperative_admin", "farmer"]);
    if (auth.errorResponse) return auth.errorResponse;

    const filters = parseCropSeasonFilters(new URL(request.url).searchParams);

    if (auth.user.role === "farmer") {
      const { seasons } = await listCropSeasonsForFarmer(auth.user.userId, filters);
      return NextResponse.json({ seasons });
    }

    const scope = await requireCooperativeAdminScope(auth.user);
    if (scope.errorResponse) return scope.errorResponse;

    const seasons = await listCropSeasonsForCooperative(scope.cooperative!.id, filters);
    return NextResponse.json({ seasons });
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

    const input = parseCreateCropSeasonInput(await request.json());
    const season = await createCropSeason(scope.cooperative!.id, input);

    return NextResponse.json({ message: "Tạo vụ mùa thành công", season }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
