import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getCooperativeForAdmin, getFarmerForUser, requireCooperativeAdminScope } from "@/lib/rbac";
import { db } from "@/lib/db";
import type { SeasonStatus } from "@prisma/client";

export async function GET(request: Request) {
  const auth = requireAuth(request, ["cooperative_admin", "farmer"]);
  if (auth.errorResponse) return auth.errorResponse;

  if (auth.user.role === "cooperative_admin") {
    const scope = await requireCooperativeAdminScope(auth.user);
    if (scope.errorResponse) return scope.errorResponse;

    const cooperativeId = scope.cooperative!.id;
    const farmers = await db.farmer.findMany({
      where: { cooperativeId },
      include: {
        fields: {
          include: {
            seasons: {
              where: { status: { not: "completed" } },
              orderBy: { createdAt: "desc" },
              take: 1,
            },
          },
        },
        user: { select: { fullName: true } },
      },
    });

    const farmerIds = farmers.map((f) => f.id);
    const fields = farmers.flatMap((f) => f.fields);
    const totalAreaHa = fields.reduce((sum, f) => sum + f.areaHa, 0);
    const activeSeasons = await db.cropSeason.count({
      where: {
        farmerId: { in: farmerIds },
        status: { in: ["preparing", "growing", "harvesting"] },
      },
    });

    const recentLogs = await db.farmingLog.findMany({
      where: { farmerId: { in: farmerIds } },
      orderBy: { createdAt: "desc" },
      take: 10,
      include: {
        farmer: { include: { user: { select: { fullName: true } } } },
        season: { select: { cropName: true, cropVariety: true } },
      },
    });

    const mapMarkers = fields.map((field) => {
      const farmer = farmers.find((f) => f.id === field.farmerId);
      const activeSeason = field.seasons[0];
      return {
        id: field.id,
        name: field.name,
        areaHa: field.areaHa,
        lat: field.lat,
        lng: field.lng,
        farmerName: farmer?.user.fullName ?? "",
        cropName: activeSeason?.cropName ?? null,
        cropVariety: activeSeason?.cropVariety ?? null,
        seasonStatus: activeSeason?.status ?? null,
      };
    });

    const seasonsByStatus = await db.cropSeason.groupBy({
      by: ["status"],
      where: { farmerId: { in: farmerIds } },
      _count: true,
    });

    return NextResponse.json({
      role: "cooperative_admin",
      stats: {
        totalAreaHa,
        farmerCount: farmers.length,
        fieldCount: fields.length,
        activeSeasons,
        seasonsByStatus: seasonsByStatus.reduce(
          (acc, row) => {
            acc[row.status] = row._count;
            return acc;
          },
          {} as Record<SeasonStatus, number>
        ),
      },
      recentLogs: recentLogs.map(formatLog),
      mapMarkers,
    });
  }

  const farmer = await getFarmerForUser(auth.user.userId);
  if (!farmer) {
    return NextResponse.json(
      { error: "Hồ sơ nông dân chưa được tạo." },
      { status: 404 }
    );
  }

  const fields = await db.field.findMany({
    where: { farmerId: farmer.id },
    include: {
      seasons: {
        where: { status: { not: "completed" } },
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });

  const totalAreaHa = fields.reduce((sum, f) => sum + f.areaHa, 0);
  const activeSeasons = await db.cropSeason.count({
    where: {
      farmerId: farmer.id,
      status: { in: ["preparing", "growing", "harvesting"] },
    },
  });

  const recentLogs = await db.farmingLog.findMany({
    where: { farmerId: farmer.id },
    orderBy: { createdAt: "desc" },
    take: 10,
    include: {
      farmer: { include: { user: { select: { fullName: true } } } },
      season: { select: { cropName: true, cropVariety: true } },
    },
  });

  const pendingSchedules = await db.schedule.count({
    where: {
      status: "pending",
      season: { farmerId: farmer.id },
    },
  });

  const mapMarkers = fields.map((field) => ({
    id: field.id,
    name: field.name,
    areaHa: field.areaHa,
    lat: field.lat,
    lng: field.lng,
    farmerName: farmer.user.fullName,
    cropName: field.seasons[0]?.cropName ?? null,
    cropVariety: field.seasons[0]?.cropVariety ?? null,
    seasonStatus: field.seasons[0]?.status ?? null,
  }));

  return NextResponse.json({
    role: "farmer",
    stats: {
      totalAreaHa,
      activeSeasons,
      pendingSchedules,
    },
    recentLogs: recentLogs.map(formatLog),
    mapMarkers,
  });
}

function formatLog(log: {
  id: string;
  activityType: string;
  activityDate: Date;
  description: string;
  status: string;
  createdAt: Date;
  farmer: { user: { fullName: string } };
  season: { cropName: string; cropVariety: string | null };
}) {
  return {
    id: log.id,
    farmerName: log.farmer.user.fullName,
    activityType: log.activityType,
    activityDate: log.activityDate,
    description: log.description,
    status: log.status,
    cropName: log.season.cropName,
    cropVariety: log.season.cropVariety,
    createdAt: log.createdAt,
  };
}
