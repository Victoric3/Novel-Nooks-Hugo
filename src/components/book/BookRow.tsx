"use client";

import { useRef } from "react";
import Link from "next/link";
import BookCard from "./BookCard";

interface BookRowProps {
  title: string;
  sectionKey: string;
  books: Array<{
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
  }>;
}

export default function BookRow({ title, sectionKey, books }: BookRowProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    const amount = scrollRef.current.clientWidth * 0.75;
    scrollRef.current.scrollBy({
      left: direction === "left" ? -amount : amount,
      behavior: "smooth",
    });
  };

  if (books.length === 0) return null;

  return (
    <section className="relative">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-bold text-foreground">{title}</h2>
        <Link
          href={`/browse?section=${sectionKey}`}
          className="text-sm font-medium text-primary hover:underline"
        >
          See all
        </Link>
      </div>

      <div className="group relative">
        {/* Left arrow */}
        <button
          onClick={() => scroll("left")}
          className="absolute -left-2 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card shadow-lg transition-opacity group-hover:flex hover:bg-muted"
          aria-label="Scroll left"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
        </button>

        {/* Scrollable row */}
        <div
          ref={scrollRef}
          className="scrollbar-hide flex gap-4 overflow-x-auto scroll-smooth pb-2"
        >
          {books.map((book) => (
            <div key={book._id} className="w-[160px] shrink-0 sm:w-[180px] md:w-[190px]">
              <BookCard book={book} />
            </div>
          ))}
        </div>

        {/* Right arrow */}
        <button
          onClick={() => scroll("right")}
          className="absolute -right-2 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card shadow-lg transition-opacity group-hover:flex hover:bg-muted"
          aria-label="Scroll right"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
        </button>
      </div>
    </section>
  );
}
