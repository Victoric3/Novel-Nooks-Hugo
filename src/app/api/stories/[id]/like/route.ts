import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Story from "@/lib/models/Story";
import { requireAuth } from "@/lib/auth";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const user = await requireAuth(req);
    const { id } = await params;

    const story = await Story.findById(id);
    if (!story) {
      return NextResponse.json(
        { status: "failed", errorMessage: "Story not found" },
        { status: 404 }
      );
    }

    const userId = user._id;
    const isLiked = story.likes.some(
      (l: { toString: () => string }) => l.toString() === userId.toString()
    );

    if (isLiked) {
      story.likes = story.likes.filter(
        (l: { toString: () => string }) => l.toString() !== userId.toString()
      );
      story.likeCount = Math.max(0, story.likeCount - 1);

      // Remove from user's likes
      user.likes = user.likes.filter(
        (l: { toString: () => string }) => l.toString() !== story._id.toString()
      );
    } else {
      story.likes.push(userId);
      story.likeCount += 1;

      // Add to user's likes
      user.likes.push(story._id);
    }

    await Promise.all([story.save(), user.save()]);

    return NextResponse.json({
      success: true,
      message: isLiked ? "Story unliked" : "Story liked",
      likeStatus: !isLiked,
      likeCount: story.likeCount,
    });
  } catch (error) {
    console.error("Like story error:", error);
    return NextResponse.json(
      { status: "failed", errorMessage: "Internal server error" },
      { status: 500 }
    );
  }
}
