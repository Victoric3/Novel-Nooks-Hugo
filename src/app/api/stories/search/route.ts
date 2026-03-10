import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Story from "@/lib/models/Story";

export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const query = searchParams.get("q") || "";

    if (!query || query.length < 2) {
      return NextResponse.json({ success: true, data: [] });
    }

    const stories = await Story.find({
      $or: [
        { title: { $regex: new RegExp(query, "i") } },
        { tags: { $regex: new RegExp(query, "i") } },
      ],
    })
      .populate("author", "username")
      .select("title slug image author tags averageRating")
      .limit(8)
      .sort({ views: -1 });

    return NextResponse.json({ success: true, data: stories });
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json(
      { status: "failed", errorMessage: "Internal server error" },
      { status: 500 }
    );
  }
}
