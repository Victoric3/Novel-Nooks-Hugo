"use client";

import { useState, useEffect } from "react";
import { formatNumber } from "@/utils/helpers";

interface Analytics {
  totalUsers: number;
  totalBooks: number;
  totalComments: number;
  totalViews: number;
  newUsersThisMonth: number;
  newBooksThisMonth: number;
  usersByRole: { _id: string; count: number }[];
  topBooks: {
    _id: string;
    title: string;
    views: number;
    likeCount: number;
    averageRating: number;
  }[];
}

export default function AdminDashboardPage() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await fetch("/api/admin/analytics", {
          credentials: "include",
        });
        const data = await res.json();
        if (data.success) setAnalytics(data.data);
      } catch (error) {
        console.error("Fetch analytics error:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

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

  if (!analytics) return <p className="text-muted-foreground">Failed to load analytics.</p>;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Admin Dashboard</h1>

      {/* Stats cards */}
      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Total Users</p>
          <p className="text-3xl font-bold">{formatNumber(analytics.totalUsers)}</p>
          <p className="mt-1 text-xs text-success">+{analytics.newUsersThisMonth} this month</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Total Books</p>
          <p className="text-3xl font-bold">{formatNumber(analytics.totalBooks)}</p>
          <p className="mt-1 text-xs text-success">+{analytics.newBooksThisMonth} this month</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Total Views</p>
          <p className="text-3xl font-bold">{formatNumber(analytics.totalViews)}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Total Comments</p>
          <p className="text-3xl font-bold">{formatNumber(analytics.totalComments)}</p>
        </div>
      </div>

      {/* Users by Role */}
      <div className="mb-8 rounded-xl border border-border bg-card p-6">
        <h2 className="mb-4 text-lg font-bold">Users by Role</h2>
        <div className="flex gap-6">
          {analytics.usersByRole.map((role) => (
            <div key={role._id} className="text-center">
              <p className="text-2xl font-bold">{role.count}</p>
              <p className="text-sm capitalize text-muted-foreground">{role._id}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Top Books */}
      <h2 className="mb-4 text-lg font-bold">Top Performing Books</h2>
      {analytics.topBooks.length === 0 ? (
        <p className="text-muted-foreground">No books yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted">
                <th className="px-4 py-3 text-left font-medium">Title</th>
                <th className="px-4 py-3 text-right font-medium">Views</th>
                <th className="px-4 py-3 text-right font-medium">Likes</th>
                <th className="px-4 py-3 text-right font-medium">Rating</th>
              </tr>
            </thead>
            <tbody>
              {analytics.topBooks.map((book) => (
                <tr key={book._id} className="border-b border-border">
                  <td className="px-4 py-3 font-medium">{book.title}</td>
                  <td className="px-4 py-3 text-right">{formatNumber(book.views)}</td>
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
