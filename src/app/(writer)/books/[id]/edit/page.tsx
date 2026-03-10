"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { GENRES } from "@/utils/constants";

interface Chapter {
  title: string;
  content: string;
}

export default function EditBookPage() {
  const router = useRouter();
  const params = useParams();
  const bookId = params.id as string;

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    summary: "",
    image: "",
    tags: [] as string[],
    labels: [] as string[],
    free: true,
    prizePerChapter: 5,
    completed: true,
  });

  const [chapters, setChapters] = useState<Chapter[]>([]);

  useEffect(() => {
    const fetchBook = async () => {
      try {
        // Fetch book metadata
        const res = await fetch(`/api/stories/${bookId}`, {
          credentials: "include",
        });
        const data = await res.json();
        if (!data.success) {
          setError("Failed to load book");
          return;
        }

        const book = data.data;
        setFormData({
          title: book.title || "",
          summary: book.summary || "",
          image: book.image || "",
          tags: book.tags || [],
          labels: book.labels || [],
          free: book.free ?? true,
          prizePerChapter: book.prizePerChapter || 5,
          completed: book.completed ?? true,
        });

        // Fetch chapter contents
        const chapterPromises = Array.from(
          { length: book.contentCount || 0 },
          (_, i) =>
            fetch(`/api/stories/${bookId}/read/${i}`, {
              credentials: "include",
            }).then((r) => r.json())
        );

        const chapterResults = await Promise.all(chapterPromises);
        const loadedChapters = chapterResults.map((r, i) => ({
          title: book.contentTitles?.[i] || `Chapter ${i + 1}`,
          content: r.success ? r.data.content : "",
        }));

        setChapters(
          loadedChapters.length > 0
            ? loadedChapters
            : [{ title: "Chapter 1", content: "" }]
        );
      } catch {
        setError("Failed to load book");
      } finally {
        setIsLoading(false);
      }
    };

    fetchBook();
  }, [bookId]);

  const addChapter = () => {
    setChapters((prev) => [
      ...prev,
      { title: `Chapter ${prev.length + 1}`, content: "" },
    ]);
  };

  const updateChapter = (index: number, field: string, value: string) => {
    setChapters((prev) =>
      prev.map((ch, i) => (i === index ? { ...ch, [field]: value } : ch))
    );
  };

  const removeChapter = (index: number) => {
    if (chapters.length <= 1) return;
    setChapters((prev) => prev.filter((_, i) => i !== index));
  };

  const toggleTag = (tag: string) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.includes(tag)
        ? prev.tags.filter((t) => t !== tag)
        : [...prev.tags, tag],
    }));
  };

  const handleSave = async () => {
    setError("");
    setSuccess("");
    setIsSaving(true);

    try {
      const content = chapters.map((ch) => ch.content);
      const contentTitles = chapters.map((ch) => ch.title);

      const res = await fetch(`/api/stories/${bookId}`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          content,
          contentTitles,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setSuccess("Book updated successfully!");
        setTimeout(() => router.push("/books"), 1500);
      } else {
        setError(data.errorMessage || "Failed to update book");
      }
    } catch {
      setError("Failed to update book");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-3xl animate-pulse space-y-4">
        <div className="h-8 w-48 rounded bg-muted" />
        <div className="h-10 rounded bg-muted" />
        <div className="h-32 rounded bg-muted" />
        <div className="h-10 rounded bg-muted" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Edit Book</h1>
        <Button variant="outline" onClick={() => router.push("/books")}>
          Cancel
        </Button>
      </div>

      {error && (
        <div className="mb-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}
      {success && (
        <div className="mb-4 rounded-lg bg-success/10 p-3 text-sm text-success">
          {success}
        </div>
      )}

      <div className="space-y-6">
        {/* Basic Info */}
        <section className="space-y-4 rounded-xl border border-border bg-card p-6">
          <h2 className="text-lg font-semibold">Basic Information</h2>
          <Input
            label="Title"
            value={formData.title}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, title: e.target.value }))
            }
            placeholder="Enter your book title"
            required
          />
          <div>
            <label className="mb-1 block text-sm font-medium">Summary</label>
            <textarea
              value={formData.summary}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, summary: e.target.value }))
              }
              placeholder="Write a compelling summary..."
              rows={4}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
          <Input
            label="Cover Image URL"
            value={formData.image}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, image: e.target.value }))
            }
            placeholder="https://example.com/cover.jpg"
          />
          <div>
            <label className="mb-2 block text-sm font-medium">Genres</label>
            <div className="flex flex-wrap gap-2">
              {GENRES.map((genre) => (
                <button
                  key={genre}
                  type="button"
                  onClick={() => toggleTag(genre)}
                  className={`rounded-full px-3 py-1 text-xs ${
                    formData.tags.includes(genre)
                      ? "bg-primary text-white"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  }`}
                >
                  {genre}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Chapters */}
        <section className="space-y-4 rounded-xl border border-border bg-card p-6">
          <h2 className="text-lg font-semibold">Chapters</h2>

          {chapters.map((ch, i) => (
            <div key={i} className="rounded-lg border border-border p-4">
              <div className="mb-3 flex items-center justify-between">
                <Input
                  value={ch.title}
                  onChange={(e) => updateChapter(i, "title", e.target.value)}
                  placeholder="Chapter title"
                  className="max-w-xs"
                />
                {chapters.length > 1 && (
                  <button
                    onClick={() => removeChapter(i)}
                    className="text-sm text-destructive hover:underline"
                  >
                    Remove
                  </button>
                )}
              </div>
              <textarea
                value={ch.content}
                onChange={(e) => updateChapter(i, "content", e.target.value)}
                placeholder="Write your chapter content here..."
                rows={8}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          ))}

          <Button variant="outline" onClick={addChapter}>
            + Add Chapter
          </Button>
        </section>

        {/* Settings */}
        <section className="space-y-4 rounded-xl border border-border bg-card p-6">
          <h2 className="text-lg font-semibold">Settings</h2>

          <div className="flex items-center gap-3">
            <label className="text-sm font-medium">Free Book</label>
            <button
              onClick={() =>
                setFormData((prev) => ({ ...prev, free: !prev.free }))
              }
              className={`relative h-6 w-11 rounded-full transition-colors ${
                formData.free ? "bg-success" : "bg-muted"
              }`}
            >
              <span
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                  formData.free ? "left-5" : "left-0.5"
                }`}
              />
            </button>
          </div>

          {!formData.free && (
            <Input
              label="Price per Chapter (vouchers)"
              type="number"
              value={formData.prizePerChapter}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  prizePerChapter: parseInt(e.target.value) || 5,
                }))
              }
              min={1}
            />
          )}

          <div className="flex items-center gap-3">
            <label className="text-sm font-medium">Completed</label>
            <button
              onClick={() =>
                setFormData((prev) => ({
                  ...prev,
                  completed: !prev.completed,
                }))
              }
              className={`relative h-6 w-11 rounded-full transition-colors ${
                formData.completed ? "bg-success" : "bg-muted"
              }`}
            >
              <span
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                  formData.completed ? "left-5" : "left-0.5"
                }`}
              />
            </button>
          </div>
        </section>

        {/* Save */}
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => router.push("/books")}>
            Cancel
          </Button>
          <Button onClick={handleSave} isLoading={isSaving}>
            Save Changes
          </Button>
        </div>
      </div>
    </div>
  );
}
