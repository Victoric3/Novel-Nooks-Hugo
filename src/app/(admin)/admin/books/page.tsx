"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

interface Book {
  _id: string;
  title: string;
  slug: string;
  image: string;
  author: { _id: string; username: string };
  views: number;
  likeCount: number;
  averageRating: number;
  contentCount: number;
  isFeatured: boolean;
  completed: boolean;
  free: boolean;
  createdAt: string;
}

export default function AdminBooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchBooks = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "20",
      });
      if (search) params.set("search", search);

      const res = await fetch(`/api/admin/books?${params}`, {
        credentials: "include",
      });
      const data = await res.json();
      if (data.success) {
        setBooks(data.data);
        setTotalPages(data.totalPages || 1);
      }
    } catch (error) {
      console.error("Fetch books error:", error);
    } finally {
      setIsLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  const handleDelete = async (bookId: string) => {
    if (!confirm("Are you sure you want to delete this book?")) return;
    try {
      const res = await fetch(`/api/admin/books?bookId=${bookId}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json();
      if (data.success) {
        setBooks((prev) => prev.filter((b) => b._id !== bookId));
      }
    } catch (error) {
      console.error("Delete error:", error);
    }
  };

  const toggleFeatured = async (bookId: string, isFeatured: boolean) => {
    try {
      if (isFeatured) {
        await fetch(`/api/admin/featured?bookId=${bookId}`, {
          method: "DELETE",
          credentials: "include",
        });
      } else {
        await fetch("/api/admin/featured", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ bookId }),
        });
      }
      setBooks((prev) =>
        prev.map((b) =>
          b._id === bookId ? { ...b, isFeatured: !isFeatured } : b
        )
      );
    } catch (error) {
      console.error("Feature toggle error:", error);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchBooks();
  };

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Book Management</h1>

      <form onSubmit={handleSearch} className="mb-6 flex gap-3">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title..."
          className="max-w-sm"
        />
        <Button type="submit">Search</Button>
      </form>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {books.map((book) => (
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
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">{book.title}</h3>
                    {book.isFeatured && (
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
                        Featured
                      </span>
                    )}
                    {book.free && (
                      <span className="rounded-full bg-success/10 px-2 py-0.5 text-xs text-success">
                        Free
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    by {book.author?.username || "Unknown"} &middot;{" "}
                    {book.contentCount} chapters &middot; {book.views} views &middot;{" "}
                    {book.likeCount} likes &middot; {book.averageRating.toFixed(1)} rating
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toggleFeatured(book._id, book.isFeatured)}
                  >
                    {book.isFeatured ? "Unfeature" : "Feature"}
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(book._id)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Page {page} of {totalPages}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
