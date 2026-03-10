import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Story from "@/lib/models/Story";

export async function GET() {
  try {
    await connectDB();

    const featuredStories = await Story.find({ isFeatured: true })
      .populate("author", "username photo")
      .select("-content")
      .limit(10)
      .sort({ updatedAt: -1 });

    // Also get a random featured book
    const count = await Story.countDocuments({ isFeatured: true });
    let randomFeatured = null;
    if (count > 0) {
      const random = Math.floor(Math.random() * count);
      randomFeatured = await Story.findOne({ isFeatured: true })
        .populate("author", "username photo")
        .select("-content")
        .skip(random);
    }

    return NextResponse.json({
      success: true,
      data: featuredStories,
      random: randomFeatured,
    });
  } catch (error) {
    console.error("Get featured error:", error);
    return NextResponse.json(
      { status: "failed", errorMessage: "Internal server error" },
      { status: 500 }
    );
  }
}
