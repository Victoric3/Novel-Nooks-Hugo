"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { formatNumber } from "@/utils/helpers";

interface BookStats {
  _id: string;
  title: string;
  slug: string;
  views: number;
  likeCount: number;
  averageRating: number;
  commentCount: number;
  contentCount: number;
}

export default function WriterDashboardPage() {
  const { user } = useAuth();
  const [books, setBooks] = useState<BookStats[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetchBooks = async () => {
      try {
        const res = await fetch(`/api/stories?author=${user._id}&limit=100`, {
          credentials: "include",
        });
        const data = await res.json();
        if (data.success) setBooks(data.data);
      } catch (error) {
        console.error("Fetch error:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchBooks();
  }, [user]);

  const totalViews = books.reduce((acc, b) => acc + (b.views || 0), 0);
  const totalLikes = books.reduce((acc, b) => acc + (b.likeCount || 0), 0);
  const totalChapters = books.reduce((acc, b) => acc + (b.contentCount || 0), 0);
  const avgRating =
    books.length > 0
      ? books.reduce((acc, b) => acc + b.averageRating, 0) / books.length
      : 0;

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 w-64 rounded bg-muted" />
        <div className="grid grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 rounded-xl bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Writer Dashboard</h1>

      {/* Stats cards */}
      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Total Books</p>
          <p className="text-3xl font-bold">{books.length}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Total Views</p>
          <p className="text-3xl font-bold">{formatNumber(totalViews)}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Total Likes</p>
          <p className="text-3xl font-bold">{formatNumber(totalLikes)}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Avg. Rating</p>
          <p className="text-3xl font-bold">{avgRating.toFixed(1)}</p>
        </div>
      </div>

      {/* Earnings */}
      <div className="mb-8 rounded-xl border border-border bg-card p-4">
        <p className="text-sm text-muted-foreground">Coins Earned</p>
        <p className="text-3xl font-bold text-primary">{user?.coins || 0}</p>
        <p className="mt-1 text-xs text-muted-foreground">
          From reader gifts and chapter purchases
        </p>
      </div>

      {/* Books table */}
      <h2 className="mb-4 text-xl font-bold">Your Books</h2>
      {books.length === 0 ? (
        <p className="text-muted-foreground">No books published yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted">
                <th className="px-4 py-3 text-left font-medium">Title</th>
                <th className="px-4 py-3 text-right font-medium">Chapters</th>
                <th className="px-4 py-3 text-right font-medium">Views</th>
                <th className="px-4 py-3 text-right font-medium">Likes</th>
                <th className="px-4 py-3 text-right font-medium">Rating</th>
              </tr>
            </thead>
            <tbody>
              {books.map((book) => (
                <tr key={book._id} className="border-b border-border">
                  <td className="px-4 py-3 font-medium">{book.title}</td>
                  <td className="px-4 py-3 text-right">{book.contentCount}</td>
                  <td className="px-4 py-3 text-right">{formatNumber(book.views || 0)}</td>
                  <td className="px-4 py-3 text-right">{formatNumber(book.likeCount)}</td>
                  <td className="px-4 py-3 text-right">{book.averageRating.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
