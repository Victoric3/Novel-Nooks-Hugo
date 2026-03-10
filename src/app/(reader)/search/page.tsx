"use client";

import { Suspense, useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import BookGrid from "@/components/book/BookGrid";

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="animate-pulse h-64 rounded bg-muted" />}>
      <SearchContent />
    </Suspense>
  );
}

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get("q") || "";
  const tags = searchParams.get("tags") || "";
  const [inputValue, setInputValue] = useState(query);
  const [books, setBooks] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    setInputValue(query);
  }, [query]);

  useEffect(() => {
    if (!query && !tags) {
      setBooks([]);
      setTotal(0);
      setIsLoading(false);
      return;
    }

    const fetchResults = async () => {
      setIsLoading(true);
      try {
        const params = new URLSearchParams();
        if (query) params.set("search", query);
        if (tags) params.set("tags", tags);
        params.set("limit", "20");

        const res = await fetch(`/api/stories?${params.toString()}`, {
          credentials: "include",
        });
        const data = await res.json();
        if (data.success) {
          setBooks(data.data);
          setTotal(data.total);
        }
      } catch (error) {
        console.error("Search error:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchResults();
  }, [query, tags]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (trimmed) {
      router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">Search Stories</h1>

      <form onSubmit={handleSearch} className="mb-8">
        <div className="relative">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Search by title, summary, or tags..."
            className="w-full rounded-xl border border-border bg-background px-4 py-3 pl-12 text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            autoFocus
          />
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <button
            type="submit"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg bg-primary px-4 py-1.5 text-sm font-medium text-white transition-colors hover:opacity-90"
          >
            Search
          </button>
        </div>
      </form>

      {query || tags ? (
        <>
          <p className="mb-6 text-sm text-muted-foreground">
            {query ? `Results for "${query}"` : `Tag: ${tags}`}
            {" — "}
            {total} result{total !== 1 ? "s" : ""}
          </p>

          {isLoading ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="aspect-[3/4] rounded-lg bg-muted" />
                  <div className="mt-2 h-4 w-3/4 rounded bg-muted" />
                </div>
              ))}
            </div>
          ) : books.length > 0 ? (
            <BookGrid books={books} />
          ) : (
            <div className="py-16 text-center">
              <p className="text-lg text-muted-foreground">No stories found</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Try a different search term
              </p>
            </div>
          )}
        </>
      ) : (
        <div className="py-16 text-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="48"
            height="48"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="mx-auto mb-4 text-muted-foreground/50"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <p className="text-lg text-muted-foreground">
            Search for your next favorite story
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Search by title, summary, or tags
          </p>
        </div>
      )}
    </div>
  );
}
