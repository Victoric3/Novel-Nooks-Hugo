import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { verifyTransaction } from "@/lib/paystack";
import Transaction from "@/lib/models/Transaction";

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const user = await requireAuth(req);

    const { searchParams } = new URL(req.url);
    const reference = searchParams.get("reference");

    if (!reference) {
      return NextResponse.json(
        { status: "failed", errorMessage: "Reference is required" },
        { status: 400 }
      );
    }

    // Check if already processed (idempotent)
    const existingTx = await Transaction.findOne({ reference });
    if (existingTx && existingTx.status === "success") {
      return NextResponse.json({
        success: true,
        message: "Payment already processed",
        coins: user.coins,
      });
    }

    const result = await verifyTransaction(reference);

    if (!result.status || result.data.status !== "success") {
      if (existingTx) {
        await Transaction.findOneAndUpdate({ reference }, { status: "failed", raw: result.data });
      }
      return NextResponse.json(
        { status: "failed", errorMessage: "Payment verification failed" },
        { status: 400 }
      );
    }

    const { metadata } = result.data;

    // Verify user matches
    if (metadata.userId !== user._id.toString()) {
      return NextResponse.json(
        { status: "failed", errorMessage: "Unauthorized" },
        { status: 403 }
      );
    }

    // Credit coins
    const coins = metadata.coins || 0;
    user.coins += coins;
    await user.save();

    // Update transaction record
    await Transaction.findOneAndUpdate(
      { reference },
      { status: "success", raw: result.data }
    );

    return NextResponse.json({
      success: true,
      message: `${coins} coins added to your account!`,
      coins: user.coins,
    });
  } catch (error) {
    console.error("Payment verify error:", error);
    return NextResponse.json(
      { status: "failed", errorMessage: "Internal server error" },
      { status: 500 }
    );
  }
}
