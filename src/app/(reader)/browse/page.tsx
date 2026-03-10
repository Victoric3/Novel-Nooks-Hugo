"use client";

import { Suspense, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import BookRow from "@/components/book/BookRow";
import BookGrid from "@/components/book/BookGrid";
import { GENRES, SECTIONS } from "@/utils/constants";

type Section = keyof typeof SECTIONS;
type BookData = {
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

const genreEmojis: Record<string, string> = {
  Romance: "💕",
  Werewolf: "🐺",
  Mafia: "🔫",
  System: "⚡",
  Fantasy: "🏰",
  Urban: "🌃",
  "YA/TEEN": "🎒",
  Paranormal: "👻",
  "Mystery/Thriller": "🔍",
  Eastern: "⛩️",
  Games: "🎮",
  History: "📜",
  "MM Romance": "🌈",
  "Sci-Fi": "🚀",
  War: "⚔️",
  Other: "📖",
};

export default function BrowsePage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-8"><div className="h-64 animate-pulse rounded-2xl bg-muted" /></div>}>
      <BrowseContent />
    </Suspense>
  );
}

function BrowseContent() {
  const searchParams = useSearchParams();
  const sectionParam = searchParams.get("section") as Section | null;

  const [sectionData, setSectionData] = useState<Record<string, BookData[]>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [featured, setFeatured] = useState<BookData | null>(null);

  // If a specific section is requested via URL, show filtered view
  const [filterSection, setFilterSection] = useState<Section | null>(sectionParam);
  const [filteredBooks, setFilteredBooks] = useState<BookData[]>([]);
  const [filterLoading, setFilterLoading] = useState(false);

  // Fetch all sections for the main browse view
  useEffect(() => {
    if (filterSection) return;

    const fetchAllSections = async () => {
      setIsLoading(true);
      const sections = Object.keys(SECTIONS) as Section[];
      const results: Record<string, BookData[]> = {};

      await Promise.all(
        sections.map(async (section) => {
          try {
            const res = await fetch(`/api/stories?section=${section}&limit=12`, {
              credentials: "include",
            });
            const data = await res.json();
            if (data.success) results[section] = data.data;
          } catch {}
        })
      );

      setSectionData(results);

      // Pick a featured book from trending
      const trending = results.trending || [];
      const featuredBook = trending.find((b) => b.isFeatured) || trending[0];
      if (featuredBook) setFeatured(featuredBook);

      setIsLoading(false);
    };

    fetchAllSections();
  }, [filterSection]);

  // Fetch filtered section
  useEffect(() => {
    if (!filterSection) return;

    const fetchFiltered = async () => {
      setFilterLoading(true);
      try {
        const res = await fetch(`/api/stories?section=${filterSection}&limit=40`, {
          credentials: "include",
        });
        const data = await res.json();
        if (data.success) setFilteredBooks(data.data);
      } catch {}
      setFilterLoading(false);
    };

    fetchFiltered();
  }, [filterSection]);

  // Filtered section view
  if (filterSection) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-6 flex items-center gap-3">
          <button
            onClick={() => setFilterSection(null)}
            className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          </button>
          <h1 className="text-2xl font-bold">{SECTIONS[filterSection]}</h1>
        </div>

        {/* Section tabs */}
        <div className="mb-8 flex gap-2 overflow-x-auto pb-2">
          {(Object.entries(SECTIONS) as [Section, string][]).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setFilterSection(key)}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                filterSection === key
                  ? "bg-primary text-white"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {filterLoading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-[3/4] rounded-lg bg-muted" />
                <div className="mt-2 h-4 w-3/4 rounded bg-muted" />
              </div>
            ))}
          </div>
        ) : (
          <BookGrid books={filteredBooks} />
        )}
      </div>
    );
  }

  // Main browse view with all sections
  return (
    <div className="pb-12">
      {/* Hero Featured Book */}
      {featured && !isLoading && (
        <div className="relative mb-10 overflow-hidden bg-gradient-to-b from-primary/5 to-background">
          <div className="mx-auto flex max-w-7xl flex-col items-center gap-8 px-4 py-10 md:flex-row md:py-16">
            {/* Book cover */}
            <Link
              href={`/book/${featured.slug}`}
              className="relative aspect-[3/4] w-48 shrink-0 overflow-hidden rounded-xl shadow-2xl transition-transform hover:scale-105 md:w-56"
            >
              <Image
                src={featured.image}
                alt={featured.title}
                fill
                className="object-cover"
                unoptimized
                priority
              />
              {featured.free && (
                <span className="absolute left-3 top-3 rounded-md bg-green-500 px-2 py-0.5 text-xs font-bold text-white shadow">
                  FREE
                </span>
              )}
            </Link>

            {/* Info */}
            <div className="flex-1 text-center md:text-left">
              <span className="mb-2 inline-block rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                Featured Story
              </span>
              <h1 className="mt-2 text-3xl font-bold md:text-4xl">
                <Link href={`/book/${featured.slug}`} className="hover:text-primary transition-colors">
                  {featured.title}
                </Link>
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                by {featured.author?.username || "Unknown"}
              </p>

              <div className="mt-3 flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground md:justify-start">
                <span className="flex items-center gap-1">
                  <svg className="h-4 w-4 text-amber-400" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
                  {featured.averageRating.toFixed(1)}
                </span>
                <span>{featured.contentCount} chapters</span>
                <span>{featured.completed ? "Completed" : "Ongoing"}</span>
              </div>

              <p className="mt-4 line-clamp-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
                {featured.summary}
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {featured.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3 md:justify-start">
                <Link
                  href={`/read/${featured.slug}/0`}
                  className="rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-dark"
                >
                  Start Reading
                </Link>
                <Link
                  href={`/book/${featured.slug}`}
                  className="rounded-lg border border-border px-6 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
                >
                  View Details
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-7xl space-y-10 px-4">
        {/* Loading state */}
        {isLoading && (
          <div className="space-y-10">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i}>
                <div className="mb-4 h-6 w-40 rounded bg-muted animate-pulse" />
                <div className="flex gap-4 overflow-hidden">
                  {Array.from({ length: 6 }).map((_, j) => (
                    <div key={j} className="w-[180px] shrink-0 animate-pulse">
                      <div className="aspect-[3/4] rounded-lg bg-muted" />
                      <div className="mt-2 h-4 w-3/4 rounded bg-muted" />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Section rows */}
        {!isLoading && (
          <>
            {sectionData.trending?.length > 0 && (
              <BookRow title="🔥 Trending Now" sectionKey="trending" books={sectionData.trending} />
            )}

            {sectionData.newReleases?.length > 0 && (
              <BookRow title="✨ New Releases" sectionKey="newReleases" books={sectionData.newReleases} />
            )}

            {/* Genre Exploration */}
            <section>
              <h2 className="mb-4 text-xl font-bold text-foreground">Explore by Genre</h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {GENRES.filter((g) => g !== "Other").map((genre) => (
                  <Link
                    key={genre}
                    href={`/search?tags=${genre}`}
                    className="group flex items-center gap-3 rounded-xl border border-border bg-card p-4 transition-all hover:border-primary/30 hover:bg-primary/5 hover:shadow-md"
                  >
                    <span className="text-2xl">{genreEmojis[genre] || "📖"}</span>
                    <span className="text-sm font-medium text-foreground group-hover:text-primary">
                      {genre}
                    </span>
                  </Link>
                ))}
              </div>
            </section>

            {sectionData.topRated?.length > 0 && (
              <BookRow title="⭐ Top Rated" sectionKey="topRated" books={sectionData.topRated} />
            )}

            {sectionData.free?.length > 0 && (
              <BookRow title="🆓 Free to Read" sectionKey="free" books={sectionData.free} />
            )}

            {sectionData.editorPicks?.length > 0 && (
              <BookRow title="🎯 Editor's Picks" sectionKey="editorPicks" books={sectionData.editorPicks} />
            )}

            {sectionData.topCommented?.length > 0 && (
              <BookRow title="💬 Most Discussed" sectionKey="topCommented" books={sectionData.topCommented} />
            )}
          </>
        )}
      </div>
    </div>
  );
}
