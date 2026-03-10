import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Story from "@/lib/models/Story";
import { requireAdmin } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    await requireAdmin(req);

    const featured = await Story.find({ isFeatured: true })
      .populate("author", "username photo")
      .select("-content")
      .sort({ updatedAt: -1 });

    return NextResponse.json({ success: true, data: featured });
  } catch (error) {
    console.error("Admin get featured error:", error);
    return NextResponse.json(
      { status: "failed", errorMessage: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    await requireAdmin(req);

    const { storyId } = await req.json();
    const story = await Story.findByIdAndUpdate(
      storyId,
      { isFeatured: true },
      { new: true }
    );

    if (!story) {
      return NextResponse.json(
        { status: "failed", errorMessage: "Story not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Story featured successfully",
    });
  } catch (error) {
    console.error("Admin feature error:", error);
    return NextResponse.json(
      { status: "failed", errorMessage: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await connectDB();
    await requireAdmin(req);

    const { storyId } = await req.json();
    const story = await Story.findByIdAndUpdate(
      storyId,
      { isFeatured: false },
      { new: true }
    );

    if (!story) {
      return NextResponse.json(
        { status: "failed", errorMessage: "Story not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Story removed from featured",
    });
  } catch (error) {
    console.error("Admin unfeature error:", error);
    return NextResponse.json(
      { status: "failed", errorMessage: "Internal server error" },
      { status: 500 }
    );
  }
}
