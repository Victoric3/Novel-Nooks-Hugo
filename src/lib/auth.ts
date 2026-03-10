import jwt from "jsonwebtoken";
import crypto from "crypto";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import connectDB from "./db";
import User, { IUserDocument } from "./models/User";
import { JwtPayload } from "@/types";
import { DAILY_VOUCHER_BONUS } from "@/utils/constants";

const JWT_SECRET_KEY = process.env.JWT_SECRET_KEY!;
const COOKIE_NAME = "token";

export function signJwt(payload: object): string {
  // 60 days in seconds
  const expiresInSeconds = 60 * 24 * 60 * 60;
  return jwt.sign(payload, JWT_SECRET_KEY, {
    expiresIn: expiresInSeconds,
  });
}

export function verifyJwt(token: string): JwtPayload {
  return jwt.verify(token, JWT_SECRET_KEY) as JwtPayload;
}

export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export async function getTokenFromRequest(
  req: NextRequest
): Promise<string | null> {
  const token = req.cookies.get(COOKIE_NAME)?.value;
  return token || null;
}

export async function getTokenFromCookies(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(COOKIE_NAME)?.value || null;
}

export function setAuthCookie(token: string): {
  name: string;
  value: string;
  options: object;
} {
  return {
    name: COOKIE_NAME,
    value: token,
    options: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax" as const,
      maxAge: 60 * 24 * 60 * 60, // 60 days
      path: "/",
    },
  };
}

export function clearAuthCookie(): {
  name: string;
  value: string;
  options: object;
} {
  return {
    name: COOKIE_NAME,
    value: "",
    options: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax" as const,
      maxAge: 0,
      path: "/",
    },
  };
}

export async function getCurrentUser(
  req: NextRequest
): Promise<IUserDocument | null> {
  try {
    const token = await getTokenFromRequest(req);
    if (!token) return null;

    const decoded = verifyJwt(token);
    await connectDB();

    const user = await User.findById(decoded.id);
    if (!user || user.tokenVersion !== decoded.tokenVersion) return null;

    return user;
  } catch {
    return null;
  }
}

export async function validateSessionAndBonus(
  req: NextRequest
): Promise<IUserDocument | null> {
  try {
    const token = await getTokenFromRequest(req);
    if (!token) return null;

    const decoded = verifyJwt(token);
    await connectDB();

    const user = await User.findById(decoded.id);
    if (!user) return null;

    await user.cleanupSessions();

    if (!user.validateSession(token)) return null;

    // Update session last active
    const hashedToken = hashToken(token);
    const session = user.sessions.find(
      (s: { token: string }) => s.token === hashedToken
    );

    if (session) {
      session.lastActive = new Date();

      // Daily voucher bonus
      const now = new Date();
      const lastVoucherTime = user.lastVoucherTime || new Date(0);
      const hoursSinceLastVoucher =
        (now.getTime() - new Date(lastVoucherTime).getTime()) / (1000 * 60 * 60);

      if (hoursSinceLastVoucher >= 24) {
        user.vouchers += DAILY_VOUCHER_BONUS;
        user.lastVoucherTime = now;
      }

      await user.save();
    }

    return user;
  } catch {
    return null;
  }
}

export async function requireAuth(
  req: NextRequest
): Promise<IUserDocument> {
  const user = await getCurrentUser(req);
  if (!user) {
    throw new Error("Unauthorized");
  }
  return user;
}

export async function requireAdmin(
  req: NextRequest
): Promise<IUserDocument> {
  const user = await requireAuth(req);
  if (user.role !== "admin") {
    throw new Error("Admin access required");
  }
  return user;
}
