import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import type { CreateFarmerInput } from "@/types/api";

export async function listCooperativeFarmers(cooperativeId: string) {
  return db.farmer.findMany({
    where: { cooperativeId },
    include: {
      user: { select: { id: true, email: true, fullName: true, phone: true, isActive: true } },
      _count: { select: { fields: true, seasons: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function createCooperativeFarmer(cooperativeId: string, input: CreateFarmerInput) {
  const existingUser = await db.user.findUnique({ where: { email: input.email } });
  if (existingUser) {
    throw new Error("Email đã được sử dụng");
  }

  const hashedPassword = await bcrypt.hash(input.password, 10);

  return db.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        email: input.email,
        passwordHash: hashedPassword,
        role: "farmer",
        fullName: input.fullName,
        phone: input.phone,
      },
    });

    return tx.farmer.create({
      data: {
        userId: user.id,
        cooperativeId,
        farmerCode: input.farmerCode,
        address: input.address,
        totalAreaHa: input.totalAreaHa ?? 0,
        joinedAt: input.joinedAt ?? new Date(),
      },
      include: {
        user: { select: { id: true, email: true, fullName: true, phone: true } },
      },
    });
  });
}
