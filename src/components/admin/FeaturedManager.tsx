"use client";

import { useState, useEffect, useCallback } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { fetchApi } from "@/utils/api";

interface Book {
  _id: string;
  title: string;
  author: string;
  rating: number;
}

interface SearchResult {
  _id: string;
  title: string;
  author: string;
}

export default function FeaturedManager() {
  const [featuredBooks, setFeaturedBooks] = useState<Book[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const fetchFeatured = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await fetchApi<{ books: Book[] }>("/api/admin/featured");
      setFeaturedBooks(data.books);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Failed to load featured books.");
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFeatured();
  }, [fetchFeatured]);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const data = await fetchApi<{ books: SearchResult[] }>(
          `/api/admin/featured/search?q=${encodeURIComponent(searchQuery.trim())}`
        );
        // Filter out books already featured
        const featuredIds = new Set(featuredBooks.map((b) => b._id));
        setSearchResults(data.books.filter((b) => !featuredIds.has(b._id)));
      } catch {
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, featuredBooks]);

  const handleAddFeatured = async (bookId: string) => {
    setAddingId(bookId);
    setError("");
    try {
      await fetchApi("/api/admin/featured", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookId }),
      });
      setSearchQuery("");
      setSearchResults([]);
      await fetchFeatured();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Failed to add featured book.");
      }
    } finally {
      setAddingId(null);
    }
  };

  const handleRemoveFeatured = async (bookId: string) => {
    setRemovingId(bookId);
    setError("");
    try {
      await fetchApi(`/api/admin/featured`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookId }),
      });
      setFeaturedBooks((prev) => prev.filter((b) => b._id !== bookId));
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Failed to remove featured book.");
      }
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">
          Featured Books Manager
        </h2>
        <p className="text-sm text-gray-500">
          Search for books to feature on the homepage.
        </p>
      </div>

      {error && (
        <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Search */}
      <div className="relative">
        <Input
          label="Search books to feature"
          type="text"
          placeholder="Search by title or author..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />

        {(searchResults.length > 0 || isSearching) && searchQuery.trim() && (
          <div className="absolute left-0 right-0 top-full z-10 mt-1 max-h-60 overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-lg">
            {isSearching ? (
              <div className="px-4 py-3 text-sm text-gray-400">
                Searching...
              </div>
            ) : searchResults.length === 0 ? (
              <div className="px-4 py-3 text-sm text-gray-400">
                No results found.
              </div>
            ) : (
              searchResults.map((book) => (
                <div
                  key={book._id}
                  className="flex items-center justify-between border-b border-gray-100 px-4 py-3 last:border-0 hover:bg-gray-50"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {book.title}
                    </p>
                    <p className="text-xs text-gray-500">by {book.author}</p>
                  </div>
                  <Button
                    variant="primary"
                    size="sm"
                    isLoading={addingId === book._id}
                    onClick={() => handleAddFeatured(book._id)}
                  >
                    Add
                  </Button>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Featured books list */}
      <div className="space-y-2">
        <h3 className="text-sm font-medium text-gray-700">
          Currently Featured ({featuredBooks.length})
        </h3>

        {isLoading ? (
          <div className="rounded-lg border border-gray-200 px-4 py-8 text-center text-sm text-gray-400">
            Loading featured books...
          </div>
        ) : featuredBooks.length === 0 ? (
          <div className="rounded-lg border border-gray-200 px-4 py-8 text-center text-sm text-gray-400">
            No featured books yet. Use the search above to add some.
          </div>
        ) : (
          <div className="divide-y divide-gray-100 rounded-lg border border-gray-200">
            {featuredBooks.map((book) => (
              <div
                key={book._id}
                className="flex items-center justify-between px-4 py-3"
              >
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {book.title}
                  </p>
                  <p className="text-xs text-gray-500">
                    by {book.author} &middot; Rating: {book.rating.toFixed(1)}
                  </p>
                </div>
                <Button
                  variant="destructive"
                  size="sm"
                  isLoading={removingId === book._id}
                  onClick={() => handleRemoveFeatured(book._id)}
                >
                  Remove
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
