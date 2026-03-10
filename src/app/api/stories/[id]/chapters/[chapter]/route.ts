import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Story from "@/lib/models/Story";
import { getCurrentUser } from "@/lib/auth";
import { FREE_CHAPTERS } from "@/utils/constants";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; chapter: string }> }
) {
  try {
    await connectDB();
    const { id, chapter } = await params;
    const chapterIndex = parseInt(chapter);

    // Find story by slug or ID
    const query = id.match(/^[0-9a-fA-F]{24}$/) ? { _id: id } : { slug: id };
    const story = await Story.findOne(query).populate("author", "username photo");

    if (!story) {
      return NextResponse.json(
        { status: "failed", errorMessage: "Story not found" },
        { status: 404 }
      );
    }

    if (chapterIndex < 0 || chapterIndex >= story.content.length) {
      return NextResponse.json(
        { status: "failed", errorMessage: "Chapter not found" },
        { status: 404 }
      );
    }

    // Free books or first FREE_CHAPTERS are always accessible
    if (story.free || chapterIndex < FREE_CHAPTERS) {
      return NextResponse.json({
        success: true,
        data: {
          content: story.content[chapterIndex],
          title: story.contentTitles[chapterIndex] || `Chapter ${chapterIndex + 1}`,
          chapterIndex,
          totalChapters: story.content.length,
          readTime: story.readTime[chapterIndex] || 0,
          storyTitle: story.title,
          storySlug: story.slug,
          author: story.author,
        },
      });
    }

    // Paid chapter — check user auth and purchase status
    const user = await getCurrentUser(req);
    if (!user) {
      return NextResponse.json(
        {
          status: "payment_required",
          errorMessage: "Please log in to read this chapter",
          chapterIndex,
          prizePerChapter: story.prizePerChapter,
        },
        { status: 401 }
      );
    }

    // Check if user has purchased this chapter
    const purchased = user.purchased.find(
      (p: { slug: string }) => p.slug === story.slug
    );
    const hasPurchased = purchased?.chapter?.includes(chapterIndex);

    if (!hasPurchased) {
      return NextResponse.json(
        {
          status: "payment_required",
          errorMessage: "This chapter requires payment",
          chapterIndex,
          prizePerChapter: story.prizePerChapter,
          userVouchers: user.vouchers,
        },
        { status: 402 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        content: story.content[chapterIndex],
        title: story.contentTitles[chapterIndex] || `Chapter ${chapterIndex + 1}`,
        chapterIndex,
        totalChapters: story.content.length,
        readTime: story.readTime[chapterIndex] || 0,
        storyTitle: story.title,
        storySlug: story.slug,
        author: story.author,
      },
    });
  } catch (error) {
    console.error("Read chapter error:", error);
    return NextResponse.json(
      { status: "failed", errorMessage: "Internal server error" },
      { status: 500 }
    );
  }
}
