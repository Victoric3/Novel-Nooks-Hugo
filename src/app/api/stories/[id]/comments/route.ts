import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Comment from "@/lib/models/Comment";
import Story from "@/lib/models/Story";
import { getCurrentUser, requireAuth } from "@/lib/auth";
import { commentSchema } from "@/lib/validations";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id: storyId } = await params;
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    const user = await getCurrentUser(req);

    const [comments, total] = await Promise.all([
      Comment.find({ story: storyId, parentComment: null })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Comment.countDocuments({ story: storyId, parentComment: null }),
    ]);

    const commentsWithStatus = comments.map((c) => ({
      ...c.toObject(),
      isLikedByCurrentUser: user
        ? c.likes.some(
            (l: { toString: () => string }) => l.toString() === user._id.toString()
          )
        : false,
    }));

    return NextResponse.json({
      success: true,
      data: commentsWithStatus,
      page,
      pages: Math.ceil(total / limit),
      total,
    });
  } catch (error) {
    console.error("Get comments error:", error);
    return NextResponse.json(
      { status: "failed", errorMessage: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const user = await requireAuth(req);
    const { id: storyId } = await params;

    const body = await req.json();
    const parsed = commentSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { status: "failed", errorMessage: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { content, parentCommentId } = parsed.data;

    const comment = await Comment.create({
      story: storyId,
      content,
      author: {
        _id: user._id,
        username: user.username,
        photo: user.photo,
      },
      parentComment: parentCommentId || null,
    });

    // If this is a reply, add it to parent's replies
    if (parentCommentId) {
      await Comment.findByIdAndUpdate(parentCommentId, {
        $push: { replies: comment._id },
      });
    }

    // Update story comment count
    await Story.findByIdAndUpdate(storyId, {
      $push: { comments: comment._id },
      $inc: { commentCount: 1 },
    });

    return NextResponse.json(
      { success: true, data: comment },
      { status: 201 }
    );
  } catch (error) {
    console.error("Add comment error:", error);
    return NextResponse.json(
      { status: "failed", errorMessage: "Internal server error" },
      { status: 500 }
    );
  }
}
