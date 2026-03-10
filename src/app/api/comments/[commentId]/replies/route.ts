import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Comment from "@/lib/models/Comment";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ commentId: string }> }
) {
  try {
    await connectDB();
    const { commentId } = await params;

    const replies = await Comment.find({ parentComment: commentId }).sort({
      createdAt: 1,
    });

    return NextResponse.json({ success: true, data: replies });
  } catch (error) {
    console.error("Get replies error:", error);
    return NextResponse.json(
      { status: "failed", errorMessage: "Internal server error" },
      { status: 500 }
    );
  }
}
