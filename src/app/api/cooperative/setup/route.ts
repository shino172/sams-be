import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(request: Request) {
  const auth = requireAuth(request, ["cooperative_admin"]);
  if (auth.errorResponse) return auth.errorResponse;

  const existing = await db.cooperative.findUnique({
    where: { managerId: auth.user.userId },
  });

  if (existing) {
    return NextResponse.json(
      { error: "Hợp tác xã đã được thiết lập cho tài khoản này." },
      { status: 409 }
    );
  }

  const body = await request.json();
  const { name, address, province, taxCode } = body;

  if (!name || !address || !province || !taxCode) {
    return NextResponse.json(
      { error: "Vui lòng nhập đầy đủ name, address, province, taxCode" },
      { status: 400 }
    );
  }

  const cooperative = await db.cooperative.create({
    data: {
      name,
      address,
      province,
      taxCode,
      managerId: auth.user.userId,
    },
  });

  return NextResponse.json({ message: "Thiết lập hợp tác xã thành công", cooperative }, { status: 201 });
}
