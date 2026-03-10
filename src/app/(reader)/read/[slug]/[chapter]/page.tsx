"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Button from "@/components/ui/Button";
import { useAuth } from "@/context/AuthContext";

interface ChapterData {
  content: string;
  title: string;
  chapterIndex: number;
  totalChapters: number;
  readTime: number;
  storyTitle: string;
  storySlug: string;
  author: { username: string };
}

export default function ChapterReaderPage() {
  const { slug, chapter } = useParams<{ slug: string; chapter: string }>();
  const router = useRouter();
  const { user, refreshUser } = useAuth();
  const [data, setData] = useState<ChapterData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [paymentRequired, setPaymentRequired] = useState(false);
  const [prizePerChapter, setPrizePerChapter] = useState(0);
  const [purchasing, setPurchasing] = useState(false);
  const [fontSize, setFontSize] = useState(16);

  const chapterIndex = parseInt(chapter);

  useEffect(() => {
    const fetchChapter = async () => {
      setIsLoading(true);
      setError("");
      setPaymentRequired(false);
      try {
        const res = await fetch(`/api/stories/${slug}/chapters/${chapterIndex}`, {
          credentials: "include",
        });
        const result = await res.json();

        if (res.status === 402 || result.status === "payment_required") {
          setPaymentRequired(true);
          setPrizePerChapter(result.prizePerChapter || 5);
        } else if (result.success) {
          setData(result.data);
        } else {
          setError(result.errorMessage || "Failed to load chapter");
        }
      } catch {
        setError("Failed to load chapter");
      } finally {
        setIsLoading(false);
      }
    };

    fetchChapter();
  }, [slug, chapterIndex]);

  const handlePurchase = async () => {
    if (!data && !slug) return;
    setPurchasing(true);
    try {
      // We need the story ID — fetch it from the detail endpoint
      const storyRes = await fetch(`/api/stories/${slug}`, {
        credentials: "include",
      });
      const storyData = await storyRes.json();
      if (!storyData.success) throw new Error("Story not found");

      const res = await fetch("/api/premium/purchase", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storyId: storyData.data._id,
          chapterIndex,
        }),
      });
      const result = await res.json();

      if (result.success) {
        await refreshUser();
        // Reload the chapter
        window.location.reload();
      } else {
        setError(result.errorMessage);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Purchase failed");
    } finally {
      setPurchasing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-6 w-1/3 rounded bg-muted" />
          <div className="h-4 w-full rounded bg-muted" />
          <div className="h-4 w-full rounded bg-muted" />
          <div className="h-4 w-3/4 rounded bg-muted" />
        </div>
      </div>
    );
  }

  if (paymentRequired) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <svg className="mx-auto h-16 w-16 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
        <h2 className="mt-4 text-xl font-bold">Locked Chapter</h2>
        <p className="mt-2 text-muted-foreground">
          This chapter costs <span className="font-bold text-secondary">{prizePerChapter} vouchers</span>
        </p>
        {user && (
          <p className="mt-1 text-sm text-muted-foreground">
            Your balance: <span className="font-medium">{user.vouchers} vouchers</span>
          </p>
        )}

        <div className="mt-6 space-y-3">
          {user ? (
            user.vouchers >= prizePerChapter ? (
              <Button onClick={handlePurchase} isLoading={purchasing} className="w-full">
                Unlock for {prizePerChapter} Vouchers
              </Button>
            ) : (
              <>
                <p className="text-sm text-destructive">Insufficient vouchers</p>
                <Link href="/shop">
                  <Button className="w-full">Get More Vouchers</Button>
                </Link>
              </>
            )
          ) : (
            <Link href={`/login?redirect=/read/${slug}/${chapterIndex}`}>
              <Button className="w-full">Sign In to Read</Button>
            </Link>
          )}
          <Link href={`/book/${slug}`}>
            <Button variant="outline" className="w-full">
              Back to Book
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="py-20 text-center">
        <p className="text-destructive">{error || "Chapter not found"}</p>
        <Link href={`/book/${slug}`}>
          <Button variant="outline" className="mt-4">Back to Book</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      {/* Top nav */}
      <div className="mb-6 flex items-center justify-between">
        <Link
          href={`/book/${data.storySlug}`}
          className="text-sm text-primary hover:underline"
        >
          &larr; {data.storyTitle}
        </Link>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFontSize((s) => Math.max(12, s - 2))}
            className="rounded border border-border px-2 py-1 text-xs"
          >
            A-
          </button>
          <span className="text-xs text-muted-foreground">{fontSize}px</span>
          <button
            onClick={() => setFontSize((s) => Math.min(24, s + 2))}
            className="rounded border border-border px-2 py-1 text-xs"
          >
            A+
          </button>
        </div>
      </div>

      {/* Chapter title */}
      <h1 className="mb-2 text-2xl font-bold">{data.title}</h1>
      <p className="mb-8 text-sm text-muted-foreground">
        {data.readTime} min read
      </p>

      {/* Content */}
      <article
        className="prose prose-lg max-w-none text-foreground leading-relaxed"
        style={{ fontSize: `${fontSize}px` }}
        dangerouslySetInnerHTML={{
          __html: data.content
            .split("\n")
            .map((p) => `<p>${p}</p>`)
            .join(""),
        }}
      />

      {/* Navigation */}
      <div className="mt-12 flex justify-between border-t border-border pt-6">
        {chapterIndex > 0 ? (
          <Link href={`/read/${data.storySlug}/${chapterIndex - 1}`}>
            <Button variant="outline">&larr; Previous Chapter</Button>
          </Link>
        ) : (
          <div />
        )}
        {chapterIndex < data.totalChapters - 1 ? (
          <Link href={`/read/${data.storySlug}/${chapterIndex + 1}`}>
            <Button>Next Chapter &rarr;</Button>
          </Link>
        ) : (
          <span className="text-sm text-muted-foreground self-center">
            End of Story
          </span>
        )}
      </div>
    </div>
  );
}
