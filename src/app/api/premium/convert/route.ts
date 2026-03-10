import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { convertCoinsSchema } from "@/lib/validations";
import { VOUCHERS_PER_COIN } from "@/utils/constants";

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const user = await requireAuth(req);

    const body = await req.json();
    const parsed = convertCoinsSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { status: "failed", errorMessage: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { coins } = parsed.data;

    if (user.coins < coins) {
      return NextResponse.json(
        { status: "failed", errorMessage: "Insufficient coins" },
        { status: 400 }
      );
    }

    const vouchers = coins * VOUCHERS_PER_COIN;

    user.coins -= coins;
    user.vouchers += vouchers;
    await user.save();

    return NextResponse.json({
      success: true,
      message: `Converted ${coins} coins into ${vouchers} vouchers`,
      coins: user.coins,
      vouchers: user.vouchers,
    });
  } catch (error) {
    console.error("Convert error:", error);
    return NextResponse.json(
      { status: "failed", errorMessage: "Internal server error" },
      { status: 500 }
    );
  }
}
