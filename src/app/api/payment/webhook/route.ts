import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/lib/models/User";
import Transaction from "@/lib/models/Transaction";
import { validateWebhookSignature } from "@/lib/paystack";

export async function POST(req: NextRequest) {
  try {
    const body = await req.text();
    const signature = req.headers.get("x-paystack-signature") || "";

    if (!validateWebhookSignature(body, signature)) {
      return NextResponse.json(
        { status: "failed", errorMessage: "Invalid signature" },
        { status: 400 }
      );
    }

    const event = JSON.parse(body);

    if (event.event === "charge.success") {
      await connectDB();

      const { metadata } = event.data;
      const reference = event.data.reference;

      if (!metadata?.userId || !metadata?.coins) {
        return NextResponse.json({ received: true });
      }

      // Idempotency: check if this transaction was already processed
      const existingTx = await Transaction.findOne({ reference });
      if (existingTx && existingTx.status === "success") {
        return NextResponse.json({ received: true });
      }

      const user = await User.findById(metadata.userId);
      if (user) {
        user.coins += metadata.coins;
        await user.save();
      }

      // Update or create transaction record
      if (existingTx) {
        existingTx.status = "success";
        existingTx.raw = event.data;
        await existingTx.save();
      } else {
        try {
          await Transaction.create({
            user: metadata.userId,
            reference,
            amount: event.data.amount || 0,
            currency: event.data.currency || "NGN",
            status: "success",
            pack: metadata.pack || "",
            coins: metadata.coins,
            metadata,
            raw: event.data,
          });
        } catch (txErr) {
          console.warn("Failed to create transaction from webhook:", txErr);
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json({ received: true });
  }
}
