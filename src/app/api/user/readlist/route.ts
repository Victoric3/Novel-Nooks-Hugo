import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { requireAuth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const user = await requireAuth(req);

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");

    // Populate readList
    await user.populate({
      path: "readList",
      select: "title slug image author summary tags averageRating likeCount free completed contentCount",
      populate: { path: "author", select: "username photo" },
      options: {
        skip: (page - 1) * limit,
        limit,
        sort: { updatedAt: -1 },
      },
    });

    return NextResponse.json({
      success: true,
      data: user.readList,
      total: user.readListLength,
      page,
      pages: Math.ceil(user.readListLength / limit),
    });
  } catch (error) {
    console.error("Get readlist error:", error);
    return NextResponse.json(
      { status: "failed", errorMessage: "Internal server error" },
      { status: 500 }
    );
  }
}
