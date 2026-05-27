import { db } from "@/lib/db";
import { getFarmerForUser } from "@/lib/rbac";
import type { CreateScheduleInput, ScheduleFilters, UpdateScheduleInput } from "@/types/api";

export async function listSchedulesForFarmer(userId: string, filters: ScheduleFilters) {
  const farmer = await getFarmerForUser(userId);
  if (!farmer) {
    throw new Error("Hồ sơ nông dân chưa được tạo.");
  }

  const schedules = await db.schedule.findMany({
    where: {
      season: { farmerId: farmer.id },
      ...(filters.cropSeasonId ? { cropSeasonId: filters.cropSeasonId } : {}),
      ...(filters.status ? { status: filters.status } : {}),
    },
    include: {
      season: {
        select: { cropName: true, cropVariety: true, field: { select: { name: true } } },
      },
    },
    orderBy: { plannedDate: "asc" },
  });

  return { farmer, schedules };
}

export async function listSchedulesForCooperative(cooperativeId: string, filters: ScheduleFilters) {
  return db.schedule.findMany({
    where: {
      season: { farmer: { cooperativeId } },
      ...(filters.cropSeasonId ? { cropSeasonId: filters.cropSeasonId } : {}),
      ...(filters.status ? { status: filters.status } : {}),
    },
    include: {
      season: {
        select: {
          cropName: true,
          farmer: { include: { user: { select: { fullName: true } } } },
          field: { select: { name: true } },
        },
      },
    },
    orderBy: { plannedDate: "asc" },
  });
}

export async function getScheduleScope(id: string) {
  return db.schedule.findUnique({
    where: { id },
    include: { season: { include: { farmer: true } } },
  });
}

export async function createSchedule(input: CreateScheduleInput) {
  return db.schedule.create({
    data: {
      cropSeasonId: input.cropSeasonId,
      title: input.title,
      taskType: input.taskType,
      plannedDate: input.plannedDate,
      note: input.note,
      status: "pending",
    },
    include: {
      season: { select: { cropName: true, field: { select: { name: true } } } },
    },
  });
}

export async function getCropSeasonForSchedule(cropSeasonId: string) {
  return db.cropSeason.findUnique({
    where: { id: cropSeasonId },
    include: { farmer: true },
  });
}

export async function updateSchedule(id: string, input: UpdateScheduleInput) {
  return db.schedule.update({
    where: { id },
    data: {
      ...(input.status ? { status: input.status } : {}),
      ...(input.completedDate
        ? { completedDate: input.completedDate }
        : input.status === "done"
          ? { completedDate: new Date() }
          : {}),
      ...(input.note !== undefined ? { note: input.note } : {}),
    },
    include: {
      season: { select: { cropName: true, field: { select: { name: true } } } },
    },
  });
}
