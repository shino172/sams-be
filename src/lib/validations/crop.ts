import type {
  CreateCropSeasonInput,
  CropSeasonFilters,
  UpdateCropSeasonInput,
} from "@/types/api";
import type { SeasonStatus } from "@prisma/client";
import {
  ensureDate,
  ensureObject,
  ensureString,
  optionalDate,
  optionalEnum,
  optionalNumber,
  optionalString,
} from "@/lib/validations/assert";

const seasonStatuses = [
  "preparing",
  "growing",
  "harvesting",
  "completed",
  "failed",
] as const satisfies readonly SeasonStatus[];

export function parseCropSeasonFilters(searchParams: URLSearchParams): CropSeasonFilters {
  return {
    status: optionalEnum(searchParams.get("status"), seasonStatuses, "status"),
  };
}

export function parseCreateCropSeasonInput(payload: unknown): CreateCropSeasonInput {
  const body = ensureObject(payload);

  return {
    fieldId: ensureString(body.fieldId, "fieldId"),
    farmerId: ensureString(body.farmerId, "farmerId"),
    cropName: ensureString(body.cropName, "cropName"),
    cropVariety: optionalString(body.cropVariety),
    startDate: ensureDate(body.startDate, "startDate"),
    expectedHarvest: ensureDate(body.expectedHarvest, "expectedHarvest"),
    expectedYieldKg: optionalNumber(body.expectedYieldKg, "expectedYieldKg"),
  };
}

export function parseUpdateCropSeasonInput(payload: unknown): UpdateCropSeasonInput {
  const body = ensureObject(payload);

  return {
    status: optionalEnum(body.status, seasonStatuses, "status"),
    actualHarvest: optionalDate(body.actualHarvest, "actualHarvest"),
    actualYieldKg: optionalNumber(body.actualYieldKg, "actualYieldKg"),
  };
}
