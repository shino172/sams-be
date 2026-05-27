import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

const JWT_SECRET = process.env.JWT_SECRET || "sams-super-secret-key-change-this-in-production";
export const AUTH_COOKIE = "sams_token";

export interface JWTPayload {
  userId: string;
  role: "cooperative_admin" | "farmer" | "staff";
  email: string;
  fullName: string;
}

export function signToken(payload: JWTPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload;
  } catch {
    return null;
  }
}

export function getAuthUser(request: Request): JWTPayload | null {
  const authHeader = request.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    return verifyToken(authHeader.split(" ")[1]);
  }

  const cookieHeader = request.headers.get("cookie");
  if (cookieHeader) {
    const match = cookieHeader.match(new RegExp(`${AUTH_COOKIE}=([^;]+)`));
    if (match?.[1]) {
      return verifyToken(decodeURIComponent(match[1]));
    }
  }

  return null;
}

export async function getAuthUserFromCookies(): Promise<JWTPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE)?.value;
  if (!token) return null;
  return verifyToken(token);
}

export function requireAuth(
  request: Request,
  allowedRoles?: ("cooperative_admin" | "farmer" | "staff")[]
): { user: JWTPayload; errorResponse: null } | { user: null; errorResponse: NextResponse } {
  const user = getAuthUser(request);

  if (!user) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { error: "Không được phép truy cập. Token không hợp lệ hoặc thiếu." },
        { status: 401 }
      ),
    };
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { error: "Bạn không có quyền thực hiện hành động này." },
        { status: 403 }
      ),
    };
  }

  return { user, errorResponse: null };
}

export function authCookieOptions(token: string) {
  return {
    name: AUTH_COOKIE,
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  };
}
