"use client";

import { useState, useEffect } from "react";
import BookGrid from "@/components/book/BookGrid";

type Tab = "readlist" | "favorites";

export default function LibraryPage() {
  const [activeTab, setActiveTab] = useState<Tab>("readlist");
  const [books, setBooks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchBooks = async () => {
      setIsLoading(true);
      try {
        const endpoint =
          activeTab === "readlist" ? "/api/user/readlist" : "/api/user/favorites";
        const res = await fetch(endpoint, { credentials: "include" });
        const data = await res.json();
        if (data.success) setBooks(data.data);
      } catch (error) {
        console.error("Library fetch error:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBooks();
  }, [activeTab]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold">My Library</h1>

      <div className="mb-6 flex gap-2">
        <button
          onClick={() => setActiveTab("readlist")}
          className={`rounded-full px-4 py-2 text-sm font-medium ${
            activeTab === "readlist"
              ? "bg-primary text-white"
              : "bg-muted text-muted-foreground"
          }`}
        >
          Reading List
        </button>
        <button
          onClick={() => setActiveTab("favorites")}
          className={`rounded-full px-4 py-2 text-sm font-medium ${
            activeTab === "favorites"
              ? "bg-primary text-white"
              : "bg-muted text-muted-foreground"
          }`}
        >
          Favorites
        </button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="aspect-[3/4] rounded-lg bg-muted" />
              <div className="mt-2 h-4 w-3/4 rounded bg-muted" />
            </div>
          ))}
        </div>
      ) : (
        <BookGrid books={books} />
      )}
    </div>
  );
}
