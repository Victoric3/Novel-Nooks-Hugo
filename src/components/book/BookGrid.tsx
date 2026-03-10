"use client";

import BookCard from "./BookCard";

interface BookGridProps {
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
  }>;
  title?: string;
}

export default function BookGrid({ books, title }: BookGridProps) {
  if (books.length === 0) {
    return (
      <div className="py-12 text-center text-muted-foreground">
        No stories found
      </div>
    );
  }

  return (
    <section>
      {title && (
        <h2 className="mb-4 text-xl font-bold text-foreground">{title}</h2>
      )}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {books.map((book) => (
          <BookCard key={book._id} book={book} />
        ))}
      </div>
    </section>
  );
}
