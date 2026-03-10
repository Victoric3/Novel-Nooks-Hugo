"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

interface FeaturedBook {
  _id: string;
  title: string;
  slug: string;
  image: string;
  author: { _id: string; username: string };
  views: number;
  likeCount: number;
}

interface SearchResult {
  _id: string;
  title: string;
  slug: string;
  image: string;
}

export default function AdminFeaturedPage() {
  const [featured, setFeatured] = useState<FeaturedBook[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    fetchFeatured();
  }, []);

  const fetchFeatured = async () => {
    try {
      const res = await fetch("/api/admin/featured", {
        credentials: "include",
      });
      const data = await res.json();
      if (data.success) setFeatured(data.data);
    } catch (error) {
      console.error("Fetch featured error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!search.trim()) return;
    setIsSearching(true);
    try {
      const res = await fetch(
        `/api/stories/search?query=${encodeURIComponent(search)}`,
        { credentials: "include" }
      );
      const data = await res.json();
      if (data.success) setSearchResults(data.data);
    } catch (error) {
      console.error("Search error:", error);
    } finally {
      setIsSearching(false);
    }
  };

  const addFeatured = async (bookId: string) => {
    try {
      const res = await fetch("/api/admin/featured", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookId }),
      });
      const data = await res.json();
      if (data.success) {
        setSearchResults([]);
        setSearch("");
        fetchFeatured();
      }
    } catch (error) {
      console.error("Add featured error:", error);
    }
  };

  const removeFeatured = async (bookId: string) => {
    try {
      const res = await fetch(`/api/admin/featured?bookId=${bookId}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json();
      if (data.success) {
        setFeatured((prev) => prev.filter((b) => b._id !== bookId));
      }
    } catch (error) {
      console.error("Remove featured error:", error);
    }
  };

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Featured Books</h1>

      {/* Search to add */}
      <div className="mb-8 rounded-xl border border-border bg-card p-6">
        <h2 className="mb-4 text-lg font-semibold">Add Featured Book</h2>
        <form onSubmit={handleSearch} className="flex gap-3">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search for a book to feature..."
            className="max-w-sm"
          />
          <Button type="submit" isLoading={isSearching}>
            Search
          </Button>
        </form>

        {searchResults.length > 0 && (
          <div className="mt-4 space-y-2">
            {searchResults.map((book) => (
              <div
                key={book._id}
                className="flex items-center gap-3 rounded-lg border border-border p-3"
              >
                <Image
                  src={book.image}
                  alt={book.title}
                  width={40}
                  height={55}
                  className="rounded object-cover"
                  unoptimized
                />
                <span className="flex-1 font-medium">{book.title}</span>
                <Button size="sm" onClick={() => addFeatured(book._id)}>
                  Feature
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Current Featured */}
      <h2 className="mb-4 text-lg font-semibold">Currently Featured</h2>
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
      ) : featured.length === 0 ? (
        <p className="text-muted-foreground">No featured books. Search above to add one.</p>
      ) : (
        <div className="space-y-3">
          {featured.map((book) => (
            <div
              key={book._id}
              className="flex items-center gap-4 rounded-xl border border-border bg-card p-4"
            >
              <Image
                src={book.image}
                alt={book.title}
                width={50}
                height={70}
                className="rounded object-cover"
                unoptimized
              />
              <div className="flex-1">
                <h3 className="font-semibold">{book.title}</h3>
                <p className="text-sm text-muted-foreground">
                  by {book.author?.username || "Unknown"} &middot; {book.views} views &middot;{" "}
                  {book.likeCount} likes
                </p>
              </div>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => removeFeatured(book._id)}
              >
                Remove
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
