import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Story from "@/lib/models/Story";
import { requireAdmin } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    await requireAdmin(req);

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const search = searchParams.get("search") || "";

    const query: Record<string, unknown> = {};
    if (search) {
      query.$or = [
        { title: { $regex: new RegExp(search, "i") } },
        { slug: { $regex: new RegExp(search, "i") } },
      ];
    }

    const [books, total] = await Promise.all([
      Story.find(query)
        .populate("author", "username")
        .select("-content")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Story.countDocuments(query),
    ]);

    return NextResponse.json({
      success: true,
      data: books,
      page,
      pages: Math.ceil(total / limit),
      total,
    });
  } catch (error) {
    console.error("Admin books error:", error);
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
    const story = await Story.findByIdAndDelete(storyId);

    if (!story) {
      return NextResponse.json(
        { status: "failed", errorMessage: "Story not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Story deleted",
    });
  } catch (error) {
    console.error("Admin delete book error:", error);
    return NextResponse.json(
      { status: "failed", errorMessage: "Internal server error" },
      { status: 500 }
    );
  }
}
