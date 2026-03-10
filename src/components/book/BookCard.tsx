"use client";

import Image from "next/image";
import Link from "next/link";
import { formatNumber } from "@/utils/helpers";

interface BookCardProps {
  book: {
    _id: string;
    title: string;
    slug: string;
    image: string;
    summary: string;
    tags: string[];
    author: { username: string; photo?: string };
    averageRating: number;
    likeCount: number;
    views?: number;
    free: boolean;
    completed: boolean;
    contentCount: number;
    isFeatured?: boolean;
  };
}

export default function BookCard({ book }: BookCardProps) {
  return (
    <Link href={`/book/${book.slug}`} className="group block">
      <div className="overflow-hidden rounded-xl bg-card shadow-md transition-shadow hover:shadow-lg">
        {/* Book cover image section with aspect ratio 0.7 (width/height) */}
        <div className="relative w-full overflow-hidden" style={{ aspectRatio: "0.7" }}>
          <Image
            src={book.image}
            alt={book.title}
            fill
            className="object-cover transition-transform group-hover:scale-105"
            sizes="(max-width: 768px) 50vw, 200px"
            unoptimized
          />

          {/* Gradient overlay at bottom of image */}
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 to-transparent" />

          {/* Star rating (left) and chapter count (right) on the overlay */}
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between px-2 pb-2">
            <span className="flex items-center gap-1 text-xs font-medium text-white">
              <svg
                className="h-3.5 w-3.5 text-amber-400"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              {book.averageRating.toFixed(1)}
            </span>
            <span className="text-xs font-medium text-white">
              {book.contentCount} ch.
            </span>
          </div>

          {/* FREE badge (green, top-left) */}
          {book.free && (
            <span className="absolute left-2 top-2 rounded bg-green-500 px-2 py-0.5 text-xs font-bold text-white">
              FREE
            </span>
          )}

          {/* Featured badge (amber, top-right) */}
          {book.isFeatured && (
            <span className="absolute right-2 top-2 rounded bg-amber-500 px-2 py-0.5 text-xs font-bold text-white">
              Featured
            </span>
          )}
        </div>

        {/* Book info below image */}
        <div className="p-3">
          <h3 className="line-clamp-1 text-sm font-bold text-foreground">
            {book.title}
          </h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {book.author?.username || "Unknown"}
          </p>
          <div className="mt-1.5 flex items-center gap-1 text-xs text-muted-foreground">
            <svg
              className="h-3.5 w-3.5 text-red-500"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"
                clipRule="evenodd"
              />
            </svg>
            <span>{formatNumber(book.likeCount)}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
