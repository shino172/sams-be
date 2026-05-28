import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getFarmerForUser, requireCooperativeAdminScope } from "@/lib/rbac";
import {
  createSchedule,
  getCropSeasonForSchedule,
  listSchedulesForCooperative,
  listSchedulesForFarmer,
} from "@/lib/services/schedule.service";
import {
  parseCreateScheduleInput,
  parseScheduleFilters,
} from "@/lib/validations/schedule";
import { handleApiError } from "@/lib/http";

export async function GET(request: Request) {
  try {
    const auth = requireAuth(request, ["cooperative_admin", "farmer"]);
    if (auth.errorResponse) return auth.errorResponse;

    const filters = parseScheduleFilters(new URL(request.url).searchParams);

    if (auth.user.role === "farmer") {
      const { schedules } = await listSchedulesForFarmer(auth.user.userId, filters);
      return NextResponse.json({ schedules });
    }

    const scope = await requireCooperativeAdminScope(auth.user);
    if (scope.errorResponse) return scope.errorResponse;

    const schedules = await listSchedulesForCooperative(scope.cooperative!.id, filters);
    return NextResponse.json({ schedules });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const auth = requireAuth(request, ["cooperative_admin", "farmer"]);
    if (auth.errorResponse) return auth.errorResponse;

    const input = parseCreateScheduleInput(await request.json());
    const season = await getCropSeasonForSchedule(input.cropSeasonId);

    if (!season) {
      return NextResponse.json({ error: "Vụ mùa không tồn tại" }, { status: 404 });
    }

    if (auth.user.role === "farmer") {
      const farmer = await getFarmerForUser(auth.user.userId);
      if (!farmer || farmer.id !== season.farmerId) {
        return NextResponse.json({ error: "Không có quyền tạo lịch cho vụ mùa này" }, { status: 403 });
      }
    } else {
      const scope = await requireCooperativeAdminScope(auth.user);
      if (scope.errorResponse) return scope.errorResponse;
      if (season.farmer.cooperativeId !== scope.cooperative!.id) {
        return NextResponse.json({ error: "Không có quyền tạo lịch cho vụ mùa này" }, { status: 403 });
      }
    }

    const schedule = await createSchedule(input);
    return NextResponse.json({ message: "Tạo lịch thành công", schedule }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
