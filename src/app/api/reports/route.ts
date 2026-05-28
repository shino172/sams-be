import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { requireCooperativeAdminScope } from "@/lib/rbac";
import {
  buildCooperativeReport,
  buildSeasonReportById,
} from "@/lib/services/report.service";

export async function GET(request: Request) {
  const auth = requireAuth(request, ["cooperative_admin"]);
  if (auth.errorResponse) return auth.errorResponse;

  const scope = await requireCooperativeAdminScope(auth.user);
  if (scope.errorResponse) return scope.errorResponse;

  const cropSeasonId = new URL(request.url).searchParams.get("cropSeasonId");

  if (cropSeasonId) {
    const report = await buildSeasonReportById(scope.cooperative!.id, cropSeasonId);
    if (!report) {
      return NextResponse.json({ error: "Vụ mùa không tồn tại" }, { status: 404 });
    }

    return NextResponse.json({ report });
  }

  return NextResponse.json(await buildCooperativeReport(scope.cooperative!.id));
}
