import { db } from "@/lib/db";

export async function buildCooperativeReport(cooperativeId: string) {
  const farmerIds = (
    await db.farmer.findMany({
      where: { cooperativeId },
      select: { id: true },
    })
  ).map((farmer) => farmer.id);

  const seasons = await db.cropSeason.findMany({
    where: { farmerId: { in: farmerIds } },
    include: {
      logs: true,
      schedules: true,
      farmer: { include: { user: { select: { fullName: true } } } },
      field: { select: { name: true } },
    },
  });

  const logsByActivity = await db.farmingLog.groupBy({
    by: ["activityType"],
    where: { farmerId: { in: farmerIds } },
    _count: true,
  });

  const seasonsByStatus = await db.cropSeason.groupBy({
    by: ["status"],
    where: { farmerId: { in: farmerIds } },
    _count: true,
  });

  const totalExpectedYield = seasons.reduce((sum, season) => sum + (season.expectedYieldKg ?? 0), 0);
  const totalActualYield = seasons.reduce((sum, season) => sum + (season.actualYieldKg ?? 0), 0);

  return {
    summary: {
      totalSeasons: seasons.length,
      totalLogs: seasons.reduce((sum, season) => sum + season.logs.length, 0),
      totalExpectedYieldKg: totalExpectedYield,
      totalActualYieldKg: totalActualYield,
      logsByActivity: logsByActivity.map((row) => ({
        activityType: row.activityType,
        count: row._count,
      })),
      seasonsByStatus: seasonsByStatus.map((row) => ({
        status: row.status,
        count: row._count,
      })),
    },
    seasons: seasons.map((season) => ({
      id: season.id,
      cropName: season.cropName,
      status: season.status,
      farmerName: season.farmer.user.fullName,
      fieldName: season.field.name,
      logCount: season.logs.length,
      scheduleCount: season.schedules.length,
      expectedYieldKg: season.expectedYieldKg,
      actualYieldKg: season.actualYieldKg,
    })),
  };
}

export async function buildSeasonReportById(cooperativeId: string, cropSeasonId: string) {
  const farmerIds = (
    await db.farmer.findMany({
      where: { cooperativeId },
      select: { id: true },
    })
  ).map((farmer) => farmer.id);

  const season = await db.cropSeason.findFirst({
    where: {
      id: cropSeasonId,
      farmerId: { in: farmerIds },
    },
    include: {
      field: true,
      farmer: { include: { user: { select: { fullName: true } } } },
      logs: true,
      schedules: true,
    },
  });

  if (!season) {
    return null;
  }

  const logsByActivity: Record<string, number> = {};
  for (const log of season.logs) {
    logsByActivity[log.activityType] = (logsByActivity[log.activityType] ?? 0) + 1;
  }

  const schedulesDone = season.schedules.filter((item) => item.status === "done").length;
  const schedulesPending = season.schedules.filter((item) => item.status === "pending").length;

  return {
    seasonId: season.id,
    cropName: season.cropName,
    cropVariety: season.cropVariety,
    status: season.status,
    farmerName: season.farmer.user.fullName,
    fieldName: season.field.name,
    fieldAreaHa: season.field.areaHa,
    startDate: season.startDate,
    expectedHarvest: season.expectedHarvest,
    actualHarvest: season.actualHarvest,
    expectedYieldKg: season.expectedYieldKg,
    actualYieldKg: season.actualYieldKg,
    totalLogs: season.logs.length,
    logsByActivity,
    schedules: {
      total: season.schedules.length,
      done: schedulesDone,
      pending: schedulesPending,
    },
  };
}
