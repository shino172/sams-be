import type {
  ActivityType,
  LogStatus,
  ScheduleStatus,
  SeasonStatus,
} from "@prisma/client";

export interface CreateFarmerInput {
  email: string;
  password: string;
  fullName: string;
  phone: string | null;
  farmerCode: string;
  address: string;
  totalAreaHa: number | null;
  joinedAt: Date | null;
}

export interface CreateFieldInput {
  farmerId: string;
  name: string;
  areaHa: number;
  soilType: string;
  locationNote: string | null;
  lat: number;
  lng: number;
  status: string | null;
}

export interface CreateCropSeasonInput {
  fieldId: string;
  farmerId: string;
  cropName: string;
  cropVariety: string | null;
  startDate: Date;
  expectedHarvest: Date;
  expectedYieldKg: number | null;
}

export interface UpdateCropSeasonInput {
  status: SeasonStatus | null;
  actualHarvest: Date | null;
  actualYieldKg: number | null;
}

export interface CropSeasonFilters {
  status: SeasonStatus | null;
}

export interface CreateFarmingLogInput {
  cropSeasonId: string;
  farmerId?: string;
  activityType: ActivityType;
  activityDate: Date | null;
  description: string;
  inputsUsed: Record<string, unknown>;
  imageUrl: string | null;
  status: LogStatus | null;
}

export interface FarmingLogFilters {
  cropSeasonId: string | null;
  status: LogStatus | null;
  activityType: ActivityType | null;
  dateFrom: Date | null;
  dateTo: Date | null;
}

export interface CreateScheduleInput {
  cropSeasonId: string;
  title: string;
  taskType: ActivityType;
  plannedDate: Date;
  note: string | null;
}

export interface UpdateScheduleInput {
  status: ScheduleStatus | null;
  completedDate: Date | null;
  note: string | null | undefined;
}

export interface ScheduleFilters {
  cropSeasonId: string | null;
  status: ScheduleStatus | null;
}
