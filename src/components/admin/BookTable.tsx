"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import { formatNumber } from "@/utils/helpers";

interface Book {
  _id: string;
  title: string;
  author: string;
  views: number;
  likes: number;
  rating: number;
  isFeatured: boolean;
}

interface BookTableProps {
  books: Book[];
  onFeatureToggle: (bookId: string) => void;
  onDelete: (bookId: string) => void;
  onRefresh: () => void;
}

export default function BookTable({
  books,
  onFeatureToggle,
  onDelete,
  onRefresh,
}: BookTableProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const handleFeatureToggle = async (bookId: string) => {
    setTogglingId(bookId);
    try {
      await onFeatureToggle(bookId);
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async (bookId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this book? This action cannot be undone."
    );
    if (!confirmed) return;

    setDeletingId(bookId);
    try {
      await onDelete(bookId);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">Book Management</h2>
        <Button variant="outline" size="sm" onClick={onRefresh}>
          Refresh
        </Button>
      </div>

      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50">
            <tr>
              <th className="whitespace-nowrap px-4 py-3 font-medium text-gray-700">
                Title
              </th>
              <th className="whitespace-nowrap px-4 py-3 font-medium text-gray-700">
                Author
              </th>
              <th className="whitespace-nowrap px-4 py-3 font-medium text-gray-700">
                Views
              </th>
              <th className="whitespace-nowrap px-4 py-3 font-medium text-gray-700">
                Likes
              </th>
              <th className="whitespace-nowrap px-4 py-3 font-medium text-gray-700">
                Rating
              </th>
              <th className="whitespace-nowrap px-4 py-3 font-medium text-gray-700">
                Featured
              </th>
              <th className="whitespace-nowrap px-4 py-3 font-medium text-gray-700">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {books.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-8 text-center text-gray-400"
                >
                  No books found.
                </td>
              </tr>
            ) : (
              books.map((book) => (
                <tr
                  key={book._id}
                  className="transition-colors hover:bg-gray-50"
                >
                  <td className="whitespace-nowrap px-4 py-3 font-medium text-gray-900">
                    {book.title}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-gray-600">
                    {book.author}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-gray-600">
                    {formatNumber(book.views)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-gray-600">
                    {formatNumber(book.likes)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-gray-600">
                    {book.rating.toFixed(1)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    {book.isFeatured ? (
                      <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-700">
                        Featured
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-500">
                        No
                      </span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Button
                        variant={book.isFeatured ? "outline" : "secondary"}
                        size="sm"
                        isLoading={togglingId === book._id}
                        onClick={() => handleFeatureToggle(book._id)}
                      >
                        {book.isFeatured ? "Unfeature" : "Feature"}
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        isLoading={deletingId === book._id}
                        onClick={() => handleDelete(book._id)}
                      >
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
