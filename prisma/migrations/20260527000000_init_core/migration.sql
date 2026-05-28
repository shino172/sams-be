-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('cooperative_admin', 'farmer', 'staff');

-- CreateEnum
CREATE TYPE "SeasonStatus" AS ENUM ('preparing', 'growing', 'harvesting', 'completed', 'failed');

-- CreateEnum
CREATE TYPE "ActivityType" AS ENUM ('watering', 'fertilizing', 'spraying', 'observation', 'harvesting');

-- CreateEnum
CREATE TYPE "LogStatus" AS ENUM ('draft', 'submitted', 'verified');

-- CreateEnum
CREATE TYPE "ScheduleStatus" AS ENUM ('pending', 'done', 'skipped');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "role" "UserRole" NOT NULL,
    "full_name" TEXT NOT NULL,
    "phone" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cooperatives" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "province" TEXT NOT NULL,
    "tax_code" TEXT NOT NULL,
    "manager_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "cooperatives_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "farmers" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "cooperative_id" TEXT NOT NULL,
    "farmer_code" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "total_area_ha" DOUBLE PRECISION NOT NULL,
    "joined_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "farmers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fields" (
    "id" TEXT NOT NULL,
    "farmer_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "area_ha" DOUBLE PRECISION NOT NULL,
    "soil_type" TEXT NOT NULL,
    "location_note" TEXT,
    "lat" DOUBLE PRECISION NOT NULL,
    "lng" DOUBLE PRECISION NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'active',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "fields_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "crop_seasons" (
    "id" TEXT NOT NULL,
    "field_id" TEXT NOT NULL,
    "farmer_id" TEXT NOT NULL,
    "crop_name" TEXT NOT NULL,
    "crop_variety" TEXT,
    "start_date" TIMESTAMP(3) NOT NULL,
    "expected_harvest" TIMESTAMP(3) NOT NULL,
    "actual_harvest" TIMESTAMP(3),
    "expected_yield_kg" DOUBLE PRECISION,
    "actual_yield_kg" DOUBLE PRECISION,
    "status" "SeasonStatus" NOT NULL DEFAULT 'preparing',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "crop_seasons_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "farming_logs" (
    "id" TEXT NOT NULL,
    "crop_season_id" TEXT NOT NULL,
    "farmer_id" TEXT NOT NULL,
    "reported_by_id" TEXT NOT NULL,
    "activity_type" "ActivityType" NOT NULL,
    "activity_date" TIMESTAMP(3) NOT NULL,
    "description" TEXT NOT NULL,
    "inputs_used" JSONB NOT NULL,
    "image_url" TEXT,
    "status" "LogStatus" NOT NULL DEFAULT 'draft',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "farming_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "schedules" (
    "id" TEXT NOT NULL,
    "crop_season_id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "task_type" "ActivityType" NOT NULL,
    "planned_date" TIMESTAMP(3) NOT NULL,
    "completed_date" TIMESTAMP(3),
    "note" TEXT,
    "status" "ScheduleStatus" NOT NULL DEFAULT 'pending',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "schedules_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "cooperatives_tax_code_key" ON "cooperatives"("tax_code");

-- CreateIndex
CREATE UNIQUE INDEX "cooperatives_manager_id_key" ON "cooperatives"("manager_id");

-- CreateIndex
CREATE UNIQUE INDEX "farmers_user_id_key" ON "farmers"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "farmers_farmer_code_key" ON "farmers"("farmer_code");

-- AddForeignKey
ALTER TABLE "cooperatives" ADD CONSTRAINT "cooperatives_manager_id_fkey" FOREIGN KEY ("manager_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farmers" ADD CONSTRAINT "farmers_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farmers" ADD CONSTRAINT "farmers_cooperative_id_fkey" FOREIGN KEY ("cooperative_id") REFERENCES "cooperatives"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fields" ADD CONSTRAINT "fields_farmer_id_fkey" FOREIGN KEY ("farmer_id") REFERENCES "farmers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "crop_seasons" ADD CONSTRAINT "crop_seasons_field_id_fkey" FOREIGN KEY ("field_id") REFERENCES "fields"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "crop_seasons" ADD CONSTRAINT "crop_seasons_farmer_id_fkey" FOREIGN KEY ("farmer_id") REFERENCES "farmers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farming_logs" ADD CONSTRAINT "farming_logs_crop_season_id_fkey" FOREIGN KEY ("crop_season_id") REFERENCES "crop_seasons"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farming_logs" ADD CONSTRAINT "farming_logs_farmer_id_fkey" FOREIGN KEY ("farmer_id") REFERENCES "farmers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farming_logs" ADD CONSTRAINT "farming_logs_reported_by_id_fkey" FOREIGN KEY ("reported_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "schedules" ADD CONSTRAINT "schedules_crop_season_id_fkey" FOREIGN KEY ("crop_season_id") REFERENCES "crop_seasons"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
