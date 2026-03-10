import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { initializeTransaction } from "@/lib/paystack";
import Transaction from "@/lib/models/Transaction";
import { COIN_PACKS } from "@/utils/constants";

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const user = await requireAuth(req);

    const { packId } = await req.json();

    const pack = COIN_PACKS.find((p) => p.id === packId);
    if (!pack) {
      return NextResponse.json(
        { status: "failed", errorMessage: "Invalid coin pack" },
        { status: 400 }
      );
    }

    const callbackUrl = `${process.env.NEXT_PUBLIC_APP_URL}/shop?verify=true`;

    const result = await initializeTransaction(
      user.email,
      pack.price,
      {
        userId: user._id.toString(),
        pack: packId,
        coins: pack.coins,
      },
      callbackUrl
    );

    if (!result.status) {
      return NextResponse.json(
        { status: "failed", errorMessage: "Payment initialization failed" },
        { status: 500 }
      );
    }

    // Save transaction record for auditing
    try {
      await Transaction.create({
        user: user._id,
        reference: result.data.reference,
        amount: pack.price * 100,
        currency: "NGN",
        status: "initialized",
        pack: packId,
        coins: pack.coins,
        metadata: { userId: user._id.toString(), pack: packId, coins: pack.coins },
        raw: result.data,
      });
    } catch (txErr) {
      console.warn("Failed to create transaction record:", txErr);
    }

    return NextResponse.json({
      success: true,
      data: result.data,
    });
  } catch (error) {
    console.error("Payment init error:", error);
    return NextResponse.json(
      { status: "failed", errorMessage: "Internal server error" },
      { status: 500 }
    );
  }
}
