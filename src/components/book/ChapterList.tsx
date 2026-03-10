"use client";

import Link from "next/link";
import { FREE_CHAPTERS } from "@/utils/constants";

interface Chapter {
  title: string;
  index: number;
}

interface ChapterListProps {
  chapters: Chapter[];
  storySlug: string;
  currentChapter?: number;
  free: boolean;
  prizePerChapter: number;
  purchasedChapters: number[];
}

export default function ChapterList({
  chapters,
  storySlug,
  currentChapter,
  free,
  prizePerChapter,
  purchasedChapters,
}: ChapterListProps) {
  const isUnlocked = (index: number): boolean => {
    if (free) return true;
    if (index <= FREE_CHAPTERS) return true;
    return purchasedChapters.includes(index);
  };

  return (
    <div className="space-y-1">
      <h3 className="mb-3 text-lg font-semibold text-foreground">
        Chapters ({chapters.length})
      </h3>

      <div className="divide-y divide-border rounded-lg border border-border bg-card">
        {chapters.map((chapter) => {
          const unlocked = isUnlocked(chapter.index);
          const isCurrent = currentChapter === chapter.index;

          return unlocked ? (
            <Link
              key={chapter.index}
              href={`/book/${storySlug}/chapter/${chapter.index}`}
              className={`flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted ${
                isCurrent ? "bg-primary/10" : ""
              }`}
            >
              <span
                className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-xs font-medium ${
                  isCurrent
                    ? "bg-primary text-white"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {chapter.index}
              </span>
              <span
                className={`flex-1 text-sm ${
                  isCurrent
                    ? "font-semibold text-primary"
                    : "text-foreground"
                }`}
              >
                {chapter.title}
              </span>
              {isCurrent && (
                <span className="text-xs font-medium text-primary">
                  Reading
                </span>
              )}
            </Link>
          ) : (
            <div
              key={chapter.index}
              className="flex items-center gap-3 px-4 py-3 opacity-60"
            >
              <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium text-muted-foreground">
                {chapter.index}
              </span>
              <span className="flex-1 text-sm text-foreground">
                {chapter.title}
              </span>
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                  />
                </svg>
                {prizePerChapter} V
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
