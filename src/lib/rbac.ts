import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import type { JWTPayload } from "@/lib/auth";

export async function getCooperativeForAdmin(userId: string) {
  return db.cooperative.findUnique({
    where: { managerId: userId },
    include: {
      farmers: {
        include: {
          user: { select: { id: true, email: true, fullName: true, phone: true } },
        },
      },
    },
  });
}

export async function getFarmerForUser(userId: string) {
  return db.farmer.findUnique({
    where: { userId },
    include: {
      user: { select: { id: true, email: true, fullName: true, phone: true, role: true } },
      cooperative: true,
    },
  });
}

export async function requireCooperativeAdminScope(user: JWTPayload) {
  if (user.role !== "cooperative_admin") {
    return {
      cooperative: null,
      errorResponse: NextResponse.json(
        { error: "Chỉ quản trị hợp tác xã mới có quyền truy cập." },
        { status: 403 }
      ),
    };
  }

  const cooperative = await getCooperativeForAdmin(user.userId);
  if (!cooperative) {
    return {
      cooperative: null,
      errorResponse: NextResponse.json(
        { error: "Tài khoản chưa được gắn với hợp tác xã. Vui lòng hoàn tất thiết lập hợp tác xã." },
        { status: 404 }
      ),
    };
  }

  return { cooperative, errorResponse: null };
}

export async function requireFarmerScope(user: JWTPayload) {
  if (user.role !== "farmer") {
    return {
      farmer: null,
      errorResponse: NextResponse.json(
        { error: "Chỉ nông dân mới có quyền truy cập." },
        { status: 403 }
      ),
    };
  }

  const farmer = await getFarmerForUser(user.userId);
  if (!farmer) {
    return {
      farmer: null,
      errorResponse: NextResponse.json(
        { error: "Hồ sơ nông dân chưa được tạo. Liên hệ quản trị hợp tác xã." },
        { status: 404 }
      ),
    };
  }

  return { farmer, errorResponse: null };
}

export function farmerIdsInCooperative(cooperativeId: string) {
  return db.farmer.findMany({
    where: { cooperativeId },
    select: { id: true },
  });
}
