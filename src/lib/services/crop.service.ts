import { db } from "@/lib/db";
import { getFarmerForUser } from "@/lib/rbac";
import type {
  CreateCropSeasonInput,
  CropSeasonFilters,
  UpdateCropSeasonInput,
} from "@/types/api";

export async function listCropSeasonsForFarmer(userId: string, filters: CropSeasonFilters) {
  const farmer = await getFarmerForUser(userId);
  if (!farmer) {
    throw new Error("Hồ sơ nông dân chưa được tạo.");
  }

  const seasons = await db.cropSeason.findMany({
    where: {
      farmerId: farmer.id,
      ...(filters.status ? { status: filters.status } : {}),
    },
    include: {
      field: { select: { id: true, name: true, areaHa: true } },
      farmer: { include: { user: { select: { fullName: true } } } },
    },
    orderBy: { createdAt: "desc" },
  });

  return { farmer, seasons };
}

export async function listCropSeasonsForCooperative(cooperativeId: string, filters: CropSeasonFilters) {
  return db.cropSeason.findMany({
    where: {
      farmer: { cooperativeId },
      ...(filters.status ? { status: filters.status } : {}),
    },
    include: {
      field: { select: { id: true, name: true, areaHa: true } },
      farmer: { include: { user: { select: { fullName: true } } } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function createCropSeason(cooperativeId: string, input: CreateCropSeasonInput) {
  const field = await db.field.findFirst({
    where: {
      id: input.fieldId,
      farmerId: input.farmerId,
      farmer: { cooperativeId },
    },
  });

  if (!field) {
    throw new Error("Lô đất không hợp lệ");
  }

  return db.cropSeason.create({
    data: {
      fieldId: input.fieldId,
      farmerId: input.farmerId,
      cropName: input.cropName,
      cropVariety: input.cropVariety,
      startDate: input.startDate,
      expectedHarvest: input.expectedHarvest,
      expectedYieldKg: input.expectedYieldKg,
      status: "preparing",
    },
    include: {
      field: { select: { id: true, name: true } },
      farmer: { include: { user: { select: { fullName: true } } } },
    },
  });
}

export async function getCropSeasonScope(id: string) {
  return db.cropSeason.findUnique({
    where: { id },
    include: { farmer: true },
  });
}

export async function updateCropSeason(id: string, input: UpdateCropSeasonInput) {
  return db.cropSeason.update({
    where: { id },
    data: {
      ...(input.status ? { status: input.status } : {}),
      ...(input.actualHarvest ? { actualHarvest: input.actualHarvest } : {}),
      ...(input.actualYieldKg != null ? { actualYieldKg: input.actualYieldKg } : {}),
    },
    include: {
      field: { select: { id: true, name: true } },
      farmer: { include: { user: { select: { fullName: true } } } },
    },
  });
}
