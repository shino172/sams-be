import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { getFarmerForUser } from "@/lib/rbac";
import type { CreateFarmingLogInput, FarmingLogFilters } from "@/types/api";

function buildDateFilter(filters: FarmingLogFilters) {
  return filters.dateFrom || filters.dateTo
    ? {
        activityDate: {
          ...(filters.dateFrom ? { gte: filters.dateFrom } : {}),
          ...(filters.dateTo ? { lte: filters.dateTo } : {}),
        },
      }
    : {};
}

export async function listFarmingLogsForFarmer(userId: string, filters: FarmingLogFilters) {
  const farmer = await getFarmerForUser(userId);
  if (!farmer) {
    throw new Error("Hồ sơ nông dân chưa được tạo.");
  }

  const logs = await db.farmingLog.findMany({
    where: {
      farmerId: farmer.id,
      ...(filters.cropSeasonId ? { cropSeasonId: filters.cropSeasonId } : {}),
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.activityType ? { activityType: filters.activityType } : {}),
      ...buildDateFilter(filters),
    },
    include: {
      season: { select: { cropName: true, cropVariety: true } },
      reportedBy: { select: { fullName: true } },
    },
    orderBy: { activityDate: "desc" },
  });

  const seasonIds = [...new Set(logs.map((log) => log.cropSeasonId))];
  const seasons = await db.cropSeason.findMany({
    where: { id: { in: seasonIds } },
    include: { field: { select: { name: true } } },
  });
  const fieldMap = new Map(seasons.map((season) => [season.id, season.field.name]));

  return {
    farmer,
    logs: logs.map((log) => ({
      ...log,
      fieldName: fieldMap.get(log.cropSeasonId) ?? null,
    })),
  };
}

export async function listFarmingLogsForCooperative(cooperativeId: string, filters: FarmingLogFilters) {
  const logs = await db.farmingLog.findMany({
    where: {
      farmer: { cooperativeId },
      ...(filters.cropSeasonId ? { cropSeasonId: filters.cropSeasonId } : {}),
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.activityType ? { activityType: filters.activityType } : {}),
      ...buildDateFilter(filters),
    },
    include: {
      season: {
        select: { cropName: true, cropVariety: true, field: { select: { name: true } } },
      },
      farmer: { include: { user: { select: { fullName: true } } } },
      reportedBy: { select: { fullName: true } },
    },
    orderBy: { activityDate: "desc" },
  });

  return logs.map((log) => ({
    ...log,
    fieldName: log.season.field?.name ?? null,
    farmerName: log.farmer.user.fullName,
  }));
}

export async function getCropSeasonForLog(cropSeasonId: string) {
  return db.cropSeason.findUnique({
    where: { id: cropSeasonId },
    include: { farmer: true },
  });
}

export async function createFarmingLog(reportedById: string, input: CreateFarmingLogInput) {
  return db.farmingLog.create({
    data: {
      cropSeasonId: input.cropSeasonId,
      farmerId: input.farmerId!,
      reportedById,
      activityType: input.activityType,
      activityDate: input.activityDate ?? new Date(),
      description: input.description,
      inputsUsed: input.inputsUsed as Prisma.InputJsonValue,
      imageUrl: input.imageUrl,
      status: input.status ?? "submitted",
    },
    include: {
      season: { select: { cropName: true, field: { select: { name: true } } } },
      reportedBy: { select: { fullName: true } },
    },
  });
}
