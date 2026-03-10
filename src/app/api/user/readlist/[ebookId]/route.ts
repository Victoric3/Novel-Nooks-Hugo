import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import { requireAuth } from "@/lib/auth";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ ebookId: string }> }
) {
  try {
    await connectDB();
    const user = await requireAuth(req);
    const { ebookId } = await params;
    const storyId = new mongoose.Types.ObjectId(ebookId);

    const isInList = user.readList.some(
      (r: { toString: () => string }) => r.toString() === ebookId
    );

    if (isInList) {
      user.readList = user.readList.filter(
        (r: { toString: () => string }) => r.toString() !== ebookId
      );
      user.readListLength = Math.max(0, user.readListLength - 1);
    } else {
      user.readList.push(storyId);
      user.readListLength += 1;
    }

    await user.save();

    return NextResponse.json({
      success: true,
      message: isInList ? "Removed from reading list" : "Added to reading list",
      isInReadingList: !isInList,
    });
  } catch (error) {
    console.error("Toggle readlist error:", error);
    return NextResponse.json(
      { status: "failed", errorMessage: "Internal server error" },
      { status: 500 }
    );
  }
}
