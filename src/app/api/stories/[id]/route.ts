import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Story from "@/lib/models/Story";
import User from "@/lib/models/User";
import { getCurrentUser, requireAuth } from "@/lib/auth";
import { storySchema } from "@/lib/validations";
import { calculateReadTime } from "@/utils/helpers";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;

    // Support lookup by slug or ID
    const query = id.match(/^[0-9a-fA-F]{24}$/)
      ? { _id: id }
      : { slug: id };

    const story = await Story.findOne(query)
      .populate("author", "username photo")
      .select("-content");

    if (!story) {
      return NextResponse.json(
        { status: "failed", errorMessage: "Story not found" },
        { status: 404 }
      );
    }

    // Increment views
    story.views += 1;
    await story.save();

    // Check user interaction
    const user = await getCurrentUser(req);
    let likeStatus = false;
    let isInReadingList = false;
    let userRating = 0;

    if (user) {
      likeStatus = story.likes.some(
        (l: { toString: () => string }) => l.toString() === user._id.toString()
      );
      isInReadingList = user.readList.some(
        (r: { toString: () => string }) => r.toString() === story._id.toString()
      );
      const rating = story.ratings.find(
        (r: { user: { toString: () => string } }) => r.user.toString() === user._id.toString()
      );
      userRating = rating?.rating || 0;
    }

    return NextResponse.json({
      success: true,
      data: {
        ...story.toObject(),
        likeStatus,
        isInReadingList,
        userRating,
      },
    });
  } catch (error) {
    console.error("Get story error:", error);
    return NextResponse.json(
      { status: "failed", errorMessage: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PUT(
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

    if (story.author.toString() !== user._id.toString()) {
      return NextResponse.json(
        { status: "failed", errorMessage: "Not authorized" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = storySchema.partial().safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { status: "failed", errorMessage: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    // Update fields
    Object.assign(story, parsed.data);

    if (body.content && Array.isArray(body.content)) {
      story.content = body.content;
      story.contentCount = body.content.length;
      story.readTime = body.content.map((ch: string) => calculateReadTime(ch));
    }

    if (body.image) story.image = body.image;

    await story.save();

    return NextResponse.json({
      success: true,
      message: "Story updated successfully",
      data: story,
    });
  } catch (error) {
    console.error("Update story error:", error);
    return NextResponse.json(
      { status: "failed", errorMessage: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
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

    if (story.author.toString() !== user._id.toString() && user.role !== "admin") {
      return NextResponse.json(
        { status: "failed", errorMessage: "Not authorized" },
        { status: 403 }
      );
    }

    await Story.findByIdAndDelete(id);

    return NextResponse.json({
      success: true,
      message: "Story deleted successfully",
    });
  } catch (error) {
    console.error("Delete story error:", error);
    return NextResponse.json(
      { status: "failed", errorMessage: "Internal server error" },
      { status: 500 }
    );
  }
}
