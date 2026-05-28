import { db } from "@/lib/db";
import type { CreateFieldInput } from "@/types/api";

export async function listCooperativeFields(cooperativeId: string) {
  return db.field.findMany({
    where: { farmer: { cooperativeId } },
    include: {
      farmer: { include: { user: { select: { fullName: true } } } },
      seasons: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function createCooperativeField(cooperativeId: string, input: CreateFieldInput) {
  const farmer = await db.farmer.findFirst({
    where: { id: input.farmerId, cooperativeId },
  });

  if (!farmer) {
    throw new Error("Nông dân không thuộc hợp tác xã");
  }

  return db.field.create({
    data: {
      farmerId: input.farmerId,
      name: input.name,
      areaHa: input.areaHa,
      soilType: input.soilType,
      locationNote: input.locationNote,
      lat: input.lat,
      lng: input.lng,
      status: input.status || "active",
    },
    include: {
      farmer: { include: { user: { select: { fullName: true } } } },
    },
  });
}
