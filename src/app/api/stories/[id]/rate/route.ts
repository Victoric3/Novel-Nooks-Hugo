import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Story from "@/lib/models/Story";
import { requireAuth } from "@/lib/auth";
import { ratingSchema } from "@/lib/validations";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const user = await requireAuth(req);
    const { id } = await params;

    const body = await req.json();
    const parsed = ratingSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { status: "failed", errorMessage: "Rating must be between 1 and 5" },
        { status: 400 }
      );
    }

    const { rating } = parsed.data;
    const story = await Story.findById(id);

    if (!story) {
      return NextResponse.json(
        { status: "failed", errorMessage: "Story not found" },
        { status: 404 }
      );
    }

    const existingRating = story.ratings.find(
      (r: { user: { toString: () => string } }) =>
        r.user.toString() === user._id.toString()
    );

    if (existingRating) {
      // Update existing rating
      const oldRating = existingRating.rating;
      existingRating.rating = rating;
      const totalRating =
        story.averageRating * story.ratingCount - oldRating + rating;
      story.averageRating = totalRating / story.ratingCount;
    } else {
      // Add new rating
      story.ratings.push({ user: user._id, rating });
      const totalRating = story.averageRating * story.ratingCount + rating;
      story.ratingCount += 1;
      story.averageRating = totalRating / story.ratingCount;
    }

    await story.save();

    return NextResponse.json({
      success: true,
      message: "Rating submitted",
      averageRating: story.averageRating,
      ratingCount: story.ratingCount,
      userRating: rating,
    });
  } catch (error) {
    console.error("Rate story error:", error);
    return NextResponse.json(
      { status: "failed", errorMessage: "Internal server error" },
      { status: 500 }
    );
  }
}
