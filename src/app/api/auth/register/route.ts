import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password, role, fullName, phone } = body;

    // Validate inputs
    if (!email || !password || !role || !fullName) {
      return NextResponse.json(
        { error: "Vui lòng nhập đầy đủ các trường email, password, role, fullName" },
        { status: 400 }
      );
    }

    // Validate role
    if (!["cooperative_admin", "farmer", "staff"].includes(role)) {
      return NextResponse.json(
        { error: "Vai trò (role) không hợp lệ" },
        { status: 400 }
      );
    }

    // Check if email already exists
    const existingUser = await db.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Email này đã được đăng ký sử dụng" },
        { status: 409 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const newUser = await db.user.create({
      data: {
        email,
        passwordHash: hashedPassword,
        role: role as "cooperative_admin" | "farmer" | "staff",
        fullName,
        phone: phone || null,
        isActive: true,
      },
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

    return NextResponse.json(
      { message: "Đăng ký tài khoản thành công", user: newUser },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Lỗi đăng ký:", error);
    return NextResponse.json(
      { error: "Lỗi hệ thống khi xử lý đăng ký tài khoản", details: error.message },
      { status: 500 }
    );
  }
}
