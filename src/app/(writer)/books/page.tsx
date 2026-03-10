"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";
import Button from "@/components/ui/Button";

interface Book {
  _id: string;
  title: string;
  slug: string;
  image: string;
  completed: boolean;
  contentCount: number;
  views: number;
  likeCount: number;
  averageRating: number;
}

export default function WriterBooksPage() {
  const { user } = useAuth();
  const [books, setBooks] = useState<Book[]>([]);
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

  const handleDelete = async (bookId: string) => {
    if (!confirm("Are you sure you want to delete this book?")) return;
    try {
      const res = await fetch(`/api/stories/${bookId}`, {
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

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">My Books</h1>
        <Link href="/books/new">
          <Button>New Book</Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : books.length === 0 ? (
        <div className="py-12 text-center text-muted-foreground">
          <p>No books yet. Start writing!</p>
          <Link href="/books/new" className="mt-4 inline-block">
            <Button>Create Your First Book</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {books.map((book) => (
            <div
              key={book._id}
              className="flex items-center gap-4 rounded-xl border border-border bg-card p-4"
            >
              <Image
                src={book.image}
                alt={book.title}
                width={60}
                height={80}
                className="rounded object-cover"
                unoptimized
              />
              <div className="flex-1">
                <h3 className="font-semibold">{book.title}</h3>
                <div className="mt-1 flex gap-4 text-xs text-muted-foreground">
                  <span>{book.contentCount} chapters</span>
                  <span>{book.completed ? "Completed" : "Ongoing"}</span>
                  <span>{book.views} views</span>
                  <span>{book.likeCount} likes</span>
                </div>
              </div>
              <div className="flex gap-2">
                <Link href={`/books/${book._id}/edit`}>
                  <Button variant="outline" size="sm">
                    Edit
                  </Button>
                </Link>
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
      )}
    </div>
  );
}
