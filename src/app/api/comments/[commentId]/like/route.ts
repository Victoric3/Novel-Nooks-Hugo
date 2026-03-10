import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Comment from "@/lib/models/Comment";
import { requireAuth } from "@/lib/auth";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ commentId: string }> }
) {
  try {
    await connectDB();
    const user = await requireAuth(req);
    const { commentId } = await params;

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return NextResponse.json(
        { status: "failed", errorMessage: "Comment not found" },
        { status: 404 }
      );
    }

    const isLiked = comment.likes.some(
      (l: { toString: () => string }) => l.toString() === user._id.toString()
    );

    if (isLiked) {
      comment.likes = comment.likes.filter(
        (l: { toString: () => string }) => l.toString() !== user._id.toString()
      );
      comment.likeCount = Math.max(0, comment.likeCount - 1);
    } else {
      comment.likes.push(user._id);
      comment.likeCount += 1;
    }

    await comment.save();

    return NextResponse.json({
      success: true,
      likeStatus: !isLiked,
      likeCount: comment.likeCount,
    });
  } catch (error) {
    console.error("Like comment error:", error);
    return NextResponse.json(
      { status: "failed", errorMessage: "Internal server error" },
      { status: 500 }
    );
  }
}
