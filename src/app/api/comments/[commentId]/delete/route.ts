import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Comment from "@/lib/models/Comment";
import Story from "@/lib/models/Story";
import { requireAuth } from "@/lib/auth";

export async function DELETE(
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

    // Only the author or admin can delete
    if (comment.author._id.toString() !== user._id.toString() && user.role !== "admin") {
      return NextResponse.json(
        { status: "failed", errorMessage: "Not authorized" },
        { status: 403 }
      );
    }

    // If it's a reply, remove from parent's replies array
    if (comment.parentComment) {
      await Comment.findByIdAndUpdate(comment.parentComment, {
        $pull: { replies: comment._id },
      });
    }

    // Delete all replies to this comment
    if (comment.replies && comment.replies.length > 0) {
      await Comment.deleteMany({ _id: { $in: comment.replies } });
    }

    // Update story comment count
    const replyCount = comment.replies?.length || 0;
    await Story.findByIdAndUpdate(comment.story, {
      $pull: { comments: comment._id },
      $inc: { commentCount: -(1 + replyCount) },
    });

    await Comment.findByIdAndDelete(commentId);

    return NextResponse.json({
      success: true,
      message: "Comment deleted",
    });
  } catch (error) {
    console.error("Delete comment error:", error);
    return NextResponse.json(
      { status: "failed", errorMessage: "Internal server error" },
      { status: 500 }
    );
  }
}
