import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getCooperativeForAdmin, getFarmerForUser } from "@/lib/rbac";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  const auth = requireAuth(request);
  if (auth.errorResponse) return auth.errorResponse;

  const user = await db.user.findUnique({
    where: { id: auth.user.userId },
    select: {
      id: true,
      email: true,
      role: true,
      fullName: true,
      phone: true,
      isActive: true,
      createdAt: true,
    },
  });

  if (!user) {
    return NextResponse.json({ error: "Người dùng không tồn tại" }, { status: 404 });
  }

  let profile: unknown = null;
  if (user.role === "cooperative_admin") {
    profile = await getCooperativeForAdmin(user.id);
  } else if (user.role === "farmer") {
    profile = await getFarmerForUser(user.id);
  }

  return NextResponse.json({ user, profile });
}
