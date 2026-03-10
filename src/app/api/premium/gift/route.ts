import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/lib/models/User";
import { requireAuth } from "@/lib/auth";
import { giftCoinsSchema } from "@/lib/validations";

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const user = await requireAuth(req);

    const body = await req.json();
    const parsed = giftCoinsSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { status: "failed", errorMessage: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { authorId, coins } = parsed.data;

    if (user.coins < coins) {
      return NextResponse.json(
        { status: "failed", errorMessage: "Insufficient coins" },
        { status: 400 }
      );
    }

    const author = await User.findById(authorId);
    if (!author) {
      return NextResponse.json(
        { status: "failed", errorMessage: "Author not found" },
        { status: 404 }
      );
    }

    user.coins -= coins;
    author.coins += coins;

    await Promise.all([user.save(), author.save()]);

    return NextResponse.json({
      success: true,
      message: `Successfully gifted ${coins} coins to ${author.username}`,
      coins: user.coins,
    });
  } catch (error) {
    console.error("Gift error:", error);
    return NextResponse.json(
      { status: "failed", errorMessage: "Internal server error" },
      { status: 500 }
    );
  }
}
