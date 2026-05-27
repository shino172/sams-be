import type { ActivityType, LogStatus } from "@prisma/client";
import type { CreateFarmingLogInput, FarmingLogFilters } from "@/types/api";
import {
  ValidationError,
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

const logStatuses = ["draft", "submitted", "verified"] as const satisfies readonly LogStatus[];

export function parseFarmingLogFilters(searchParams: URLSearchParams): FarmingLogFilters {
  return {
    cropSeasonId: optionalString(searchParams.get("cropSeasonId")),
    status: optionalEnum(searchParams.get("status"), logStatuses, "status"),
    activityType: optionalEnum(searchParams.get("activityType"), activityTypes, "activityType"),
    dateFrom: optionalDate(searchParams.get("dateFrom"), "dateFrom"),
    dateTo: optionalDate(searchParams.get("dateTo"), "dateTo"),
  };
}

export function parseCreateFarmingLogInput(payload: unknown): CreateFarmingLogInput {
  const body = ensureObject(payload);
  const inputsUsed = body.inputsUsed ?? {};

  if (typeof inputsUsed !== "object" || Array.isArray(inputsUsed)) {
    throw new ValidationError("inputsUsed phải là object hợp lệ.");
  }

  return {
    cropSeasonId: ensureString(body.cropSeasonId, "cropSeasonId"),
    activityType: optionalEnum(body.activityType, activityTypes, "activityType")!,
    activityDate: optionalDate(body.activityDate, "activityDate"),
    description: ensureString(body.description, "description"),
    inputsUsed: inputsUsed as Record<string, unknown>,
    imageUrl: optionalString(body.imageUrl),
    status: optionalEnum(body.status, logStatuses, "status"),
  };
}
