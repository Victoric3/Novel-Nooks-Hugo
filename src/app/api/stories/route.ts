import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import Story from "@/lib/models/Story";
import { getCurrentUser, requireAuth } from "@/lib/auth";
import { storySchema } from "@/lib/validations";
import { calculateReadTime } from "@/utils/helpers";

export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const tags = searchParams.get("tags");
    const free = searchParams.get("free");
    const completed = searchParams.get("completed");
    const minRating = searchParams.get("minRating");
    const section = searchParams.get("section");
    const authorId = searchParams.get("author");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    const user = await getCurrentUser(req);
    const userId = user?._id;

    const sectionSortMap: Record<string, string> = {
      trending: "rankPoints",
      newReleases: "createdAt",
      topRated: "averageRating",
      free: "rankPoints",
      bestSelling: "likeCount",
      editorPicks: "rankPoints",
      topCommented: "commentCount",
    };

    // Build aggregation pipeline
    const pipeline: mongoose.PipelineStage[] = [
      // Calculate likeCount and contentCount
      {
        $addFields: {
          likeCount: {
            $cond: {
              if: { $isArray: "$likes" },
              then: { $size: "$likes" },
              else: 0,
            },
          },
          contentCount: {
            $cond: {
              if: { $isArray: "$content" },
              then: { $size: "$content" },
              else: 0,
            },
          },
        },
      },
      // Calculate rankPoints
      {
        $addFields: {
          rankPoints: {
            $add: [
              { $multiply: ["$commentCount", 2] },
              "$likeCount",
              {
                $cond: [
                  { $gte: ["$averageRating", 3] },
                  { $multiply: ["$averageRating", "$ratingCount", 10] },
                  {
                    $multiply: [
                      { $subtract: [3, "$averageRating"] },
                      "$ratingCount",
                      -10,
                    ],
                  },
                ],
              },
            ],
          },
        },
      },
      // Join author info
      {
        $lookup: {
          from: "users",
          let: { authorId: "$author" },
          pipeline: [
            { $match: { $expr: { $eq: ["$_id", "$$authorId"] } } },
            { $project: { username: 1, photo: 1 } },
          ],
          as: "authorInfo",
        },
      },
      { $unwind: "$authorInfo" },
    ];

    // Section filters
    if (section === "free") pipeline.push({ $match: { free: true } });
    if (tags) pipeline.push({ $match: { tags: { $all: tags.split(",") } } });
    if (free !== null && free !== undefined) {
      pipeline.push({ $match: { free: free === "true" } });
    }
    if (completed !== null && completed !== undefined) {
      pipeline.push({ $match: { completed: completed === "true" } });
    }
    if (minRating) {
      pipeline.push({ $match: { averageRating: { $gte: parseFloat(minRating) } } });
    }
    if (search) {
      pipeline.push({
        $match: {
          $or: [
            { title: { $regex: new RegExp(search, "i") } },
            { summary: { $regex: new RegExp(search, "i") } },
          ],
        },
      });
    }
    if (authorId) {
      pipeline.push({
        $match: { author: new mongoose.Types.ObjectId(authorId) },
      });
    }

    // User interaction status
    if (userId) {
      pipeline.push(
        {
          $addFields: {
            likeStatus: { $in: [userId, "$likes"] },
          },
        }
      );
    } else {
      pipeline.push({ $addFields: { likeStatus: false } });
    }

    // Sorting
    const sortField = section && sectionSortMap[section] ? sectionSortMap[section] : "rankPoints";
    pipeline.push({ $sort: { [sortField]: -1 } } as mongoose.PipelineStage);

    // Pagination
    pipeline.push({
      $facet: {
        metadata: [{ $count: "total" }],
        data: [
          { $skip: skip },
          { $limit: limit },
          {
            $project: {
              _id: 1,
              title: 1,
              slug: 1,
              summary: 1,
              tags: 1,
              image: 1,
              readTime: 1,
              free: 1,
              prizePerChapter: 1,
              createdAt: 1,
              updatedAt: 1,
              author: "$authorInfo",
              likeCount: 1,
              commentCount: 1,
              contentCount: 1,
              averageRating: 1,
              ratingCount: 1,
              rankPoints: 1,
              completed: 1,
              isFeatured: 1,
              views: 1,
              likeStatus: 1,
            },
          },
        ],
      },
    });

    const result = await Story.aggregate(pipeline);
    const total = result[0].metadata[0]?.total || 0;
    const stories = result[0].data;

    return NextResponse.json({
      success: true,
      data: stories,
      page,
      pages: Math.ceil(total / limit),
      total,
    });
  } catch (error) {
    console.error("Get stories error:", error);
    return NextResponse.json(
      { status: "failed", errorMessage: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const user = await requireAuth(req);

    const body = await req.json();
    const parsed = storySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { status: "failed", errorMessage: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { title, summary, tags, labels, free: isFree, prizePerChapter, completed, contentTitles } = parsed.data;
    const content: string[] = body.content;

    if (!content || !Array.isArray(content) || content.length === 0) {
      return NextResponse.json(
        { status: "failed", errorMessage: "Content is required" },
        { status: 400 }
      );
    }

    const readTime = content.map((chapter: string) => calculateReadTime(chapter));

    const newStory = await Story.create({
      title,
      content,
      author: user._id,
      image: body.image || "https://i.ibb.co/Jx8zhtr/story.jpg",
      readTime,
      tags,
      labels,
      summary,
      prizePerChapter: isFree ? 0 : (prizePerChapter || 5),
      free: isFree,
      completed: completed ?? true,
      contentTitles: contentTitles || content.map((_: string, i: number) => `Chapter ${i + 1}`),
      contentCount: content.length,
    });

    return NextResponse.json(
      { success: true, message: "Story added successfully", data: newStory },
      { status: 201 }
    );
  } catch (error) {
    console.error("Add story error:", error);
    return NextResponse.json(
      { status: "failed", errorMessage: "Internal server error" },
      { status: 500 }
    );
  }
}
