import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getFarmerForUser, requireCooperativeAdminScope } from "@/lib/rbac";
import { handleApiError } from "@/lib/http";
import {
  getScheduleScope,
  updateSchedule,
} from "@/lib/services/schedule.service";
import { parseUpdateScheduleInput } from "@/lib/validations/schedule";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = requireAuth(request, ["cooperative_admin", "farmer"]);
    if (auth.errorResponse) return auth.errorResponse;

    const { id } = await params;
    const input = parseUpdateScheduleInput(await request.json());
    const schedule = await getScheduleScope(id);

    if (!schedule) {
      return NextResponse.json({ error: "Lịch không tồn tại" }, { status: 404 });
    }

    if (auth.user.role === "farmer") {
      const farmer = await getFarmerForUser(auth.user.userId);
      if (!farmer || farmer.id !== schedule.season.farmerId) {
        return NextResponse.json({ error: "Không có quyền cập nhật lịch này" }, { status: 403 });
      }
    } else {
      const scope = await requireCooperativeAdminScope(auth.user);
      if (scope.errorResponse) return scope.errorResponse;
      if (schedule.season.farmer.cooperativeId !== scope.cooperative!.id) {
        return NextResponse.json({ error: "Không có quyền cập nhật lịch này" }, { status: 403 });
      }
    }

    const updated = await updateSchedule(id, input);
    return NextResponse.json({ message: "Cập nhật lịch thành công", schedule: updated });
  } catch (error) {
    return handleApiError(error);
  }
}
