import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/lib/models/User";
import Story from "@/lib/models/Story";
import Comment from "@/lib/models/Comment";
import { requireAdmin } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    await requireAdmin(req);

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [
      totalUsers,
      totalBooks,
      totalComments,
      newUsersThisMonth,
      newBooksThisMonth,
      usersByRole,
      viewsResult,
      topBooks,
    ] = await Promise.all([
      User.countDocuments(),
      Story.countDocuments(),
      Comment.countDocuments(),
      User.countDocuments({ createdAt: { $gte: startOfMonth } }),
      Story.countDocuments({ createdAt: { $gte: startOfMonth } }),
      User.aggregate([
        { $group: { _id: "$role", count: { $sum: 1 } } },
      ]),
      Story.aggregate([
        { $group: { _id: null, totalViews: { $sum: "$views" } } },
      ]),
      Story.find()
        .populate("author", "username")
        .select("title slug views likeCount averageRating commentCount")
        .sort({ views: -1 })
        .limit(10),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        totalUsers,
        totalBooks,
        totalComments,
        totalViews: viewsResult[0]?.totalViews || 0,
        newUsersThisMonth,
        newBooksThisMonth,
        usersByRole: Object.fromEntries(
          usersByRole.map((r) => [r._id, r.count])
        ),
        topBooks,
      },
    });
  } catch (error) {
    console.error("Analytics error:", error);
    return NextResponse.json(
      { status: "failed", errorMessage: "Internal server error" },
      { status: 500 }
    );
  }
}
