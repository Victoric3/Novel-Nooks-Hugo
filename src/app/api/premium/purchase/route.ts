import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Story from "@/lib/models/Story";
import { requireAuth } from "@/lib/auth";
import { purchaseChapterSchema } from "@/lib/validations";
import { FREE_CHAPTERS } from "@/utils/constants";

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const user = await requireAuth(req);

    const body = await req.json();
    const parsed = purchaseChapterSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { status: "failed", errorMessage: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { storyId, chapterIndex } = parsed.data;

    const story = await Story.findById(storyId);
    if (!story) {
      return NextResponse.json(
        { status: "failed", errorMessage: "Story not found" },
        { status: 404 }
      );
    }

    // Free books or free chapters don't need purchase
    if (story.free || chapterIndex < FREE_CHAPTERS) {
      return NextResponse.json({
        success: true,
        message: "This chapter is free",
      });
    }

    // Check if already purchased
    const purchasedEntry = user.purchased.find(
      (p: { slug: string }) => p.slug === story.slug
    );
    if (purchasedEntry?.chapter?.includes(chapterIndex)) {
      return NextResponse.json({
        success: true,
        message: "Already purchased",
      });
    }

    // Check vouchers
    const cost = story.prizePerChapter;
    if (user.vouchers < cost) {
      return NextResponse.json(
        {
          status: "failed",
          errorMessage: "Insufficient vouchers",
          required: cost,
          current: user.vouchers,
        },
        { status: 402 }
      );
    }

    // Deduct vouchers
    user.vouchers -= cost;

    // Record purchase
    if (purchasedEntry) {
      purchasedEntry.chapter.push(chapterIndex);
    } else {
      user.purchased.push({ slug: story.slug, chapter: [chapterIndex] });
    }

    await user.save();

    return NextResponse.json({
      success: true,
      message: "Chapter purchased",
      vouchers: user.vouchers,
    });
  } catch (error) {
    console.error("Purchase error:", error);
    return NextResponse.json(
      { status: "failed", errorMessage: "Internal server error" },
      { status: 500 }
    );
  }
}
