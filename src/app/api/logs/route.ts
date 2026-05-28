import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getFarmerForUser, requireCooperativeAdminScope } from "@/lib/rbac";
import {
  createFarmingLog,
  getCropSeasonForLog,
  listFarmingLogsForCooperative,
  listFarmingLogsForFarmer,
} from "@/lib/services/log.service";
import {
  parseCreateFarmingLogInput,
  parseFarmingLogFilters,
} from "@/lib/validations/log";
import { handleApiError } from "@/lib/http";

export async function GET(request: Request) {
  try {
    const auth = requireAuth(request, ["cooperative_admin", "farmer"]);
    if (auth.errorResponse) return auth.errorResponse;

    const filters = parseFarmingLogFilters(new URL(request.url).searchParams);

    if (auth.user.role === "farmer") {
      const { logs } = await listFarmingLogsForFarmer(auth.user.userId, filters);
      return NextResponse.json({ logs });
    }

    const scope = await requireCooperativeAdminScope(auth.user);
    if (scope.errorResponse) return scope.errorResponse;

    const logs = await listFarmingLogsForCooperative(scope.cooperative!.id, filters);
    return NextResponse.json({ logs });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const auth = requireAuth(request, ["cooperative_admin", "farmer"]);
    if (auth.errorResponse) return auth.errorResponse;

    const input = parseCreateFarmingLogInput(await request.json());
    const season = await getCropSeasonForLog(input.cropSeasonId);

    if (!season) {
      return NextResponse.json({ error: "Vụ mùa không tồn tại" }, { status: 404 });
    }

    if (auth.user.role === "farmer") {
      const farmer = await getFarmerForUser(auth.user.userId);
      if (!farmer || farmer.id !== season.farmerId) {
        return NextResponse.json({ error: "Không có quyền ghi nhật ký cho vụ mùa này" }, { status: 403 });
      }
    } else {
      const scope = await requireCooperativeAdminScope(auth.user);
      if (scope.errorResponse) return scope.errorResponse;
      if (season.farmer.cooperativeId !== scope.cooperative!.id) {
        return NextResponse.json({ error: "Không có quyền ghi nhật ký cho vụ mùa này" }, { status: 403 });
      }
    }

    const log = await createFarmingLog(auth.user.userId, {
      ...input,
      farmerId: season.farmerId,
    });

    return NextResponse.json({ message: "Ghi nhật ký thành công", log }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
