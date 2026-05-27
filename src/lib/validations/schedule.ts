import type { ActivityType, ScheduleStatus } from "@prisma/client";
import type { CreateScheduleInput, ScheduleFilters, UpdateScheduleInput } from "@/types/api";
import {
  ensureDate,
  ensureObject,
  ensureString,
  optionalDate,
  optionalEnum,
  optionalString,
} from "@/lib/validations/assert";

const activityTypes = [
  "watering",
  "fertilizing",
  "spraying",
  "observation",
  "harvesting",
] as const satisfies readonly ActivityType[];

const scheduleStatuses = ["pending", "done", "skipped"] as const satisfies readonly ScheduleStatus[];

export function parseScheduleFilters(searchParams: URLSearchParams): ScheduleFilters {
  return {
    cropSeasonId: optionalString(searchParams.get("cropSeasonId")),
    status: optionalEnum(searchParams.get("status"), scheduleStatuses, "status"),
  };
}

export function parseCreateScheduleInput(payload: unknown): CreateScheduleInput {
  const body = ensureObject(payload);

  return {
    cropSeasonId: ensureString(body.cropSeasonId, "cropSeasonId"),
    title: ensureString(body.title, "title"),
    taskType: optionalEnum(body.taskType, activityTypes, "taskType")!,
    plannedDate: ensureDate(body.plannedDate, "plannedDate"),
    note: optionalString(body.note),
  };
}

export function parseUpdateScheduleInput(payload: unknown): UpdateScheduleInput {
  const body = ensureObject(payload);

  return {
    status: optionalEnum(body.status, scheduleStatuses, "status"),
    completedDate: optionalDate(body.completedDate, "completedDate"),
    note: body.note === undefined ? undefined : optionalString(body.note),
  };
}
