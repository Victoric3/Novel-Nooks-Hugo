import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/lib/models/User";
import { requireAdmin } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    await requireAdmin(req);

    const { userId, amount } = await req.json();

    if (!userId || typeof amount !== "number") {
      return NextResponse.json(
        { status: "failed", errorMessage: "userId and amount are required" },
        { status: 400 }
      );
    }

    const targetUser = await User.findById(userId);
    if (!targetUser) {
      return NextResponse.json(
        { status: "failed", errorMessage: "User not found" },
        { status: 404 }
      );
    }

    targetUser.vouchers += amount;
    if (targetUser.vouchers < 0) targetUser.vouchers = 0;
    await targetUser.save();

    return NextResponse.json({
      success: true,
      message: `Vouchers adjusted by ${amount}. New balance: ${targetUser.vouchers}`,
      vouchers: targetUser.vouchers,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "Admin access required") {
      return NextResponse.json(
        { status: "failed", errorMessage: "Admin access required" },
        { status: 403 }
      );
    }
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json(
        { status: "failed", errorMessage: "Unauthorized" },
        { status: 401 }
      );
    }
    console.error("Adjust vouchers error:", error);
    return NextResponse.json(
      { status: "failed", errorMessage: "Internal server error" },
      { status: 500 }
    );
  }
}
