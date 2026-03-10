"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { GENRES } from "@/utils/constants";

export default function NewBookPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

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

  const [chapters, setChapters] = useState([
    { title: "Chapter 1", content: "" },
  ]);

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

  const handleSubmit = async () => {
    setError("");
    setIsLoading(true);

    try {
      const content = chapters.map((ch) => ch.content);
      const contentTitles = chapters.map((ch) => ch.title);

      const res = await fetch("/api/stories", {
        method: "POST",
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
        router.push("/books");
      } else {
        setError(data.errorMessage);
      }
    } catch {
      setError("Failed to publish book");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <h1 className="mb-6 text-2xl font-bold">Publish New Book</h1>

      {/* Progress */}
      <div className="mb-8 flex gap-2">
        {[1, 2, 3].map((s) => (
          <div
            key={s}
            className={`h-2 flex-1 rounded-full ${
              s <= step ? "bg-primary" : "bg-muted"
            }`}
          />
        ))}
      </div>

      {error && (
        <div className="mb-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {/* Step 1: Basic Info */}
      {step === 1 && (
        <div className="space-y-4">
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

          <Button onClick={() => setStep(2)} disabled={!formData.title || !formData.summary}>
            Next
          </Button>
        </div>
      )}

      {/* Step 2: Chapters */}
      {step === 2 && (
        <div className="space-y-4">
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

          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setStep(1)}>
              Back
            </Button>
            <Button
              onClick={() => setStep(3)}
              disabled={chapters.some((ch) => !ch.content)}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Step 3: Settings & Publish */}
      {step === 3 && (
        <div className="space-y-4">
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
                setFormData((prev) => ({ ...prev, completed: !prev.completed }))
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

          {/* Review */}
          <div className="rounded-lg bg-muted p-4">
            <h3 className="font-medium">Review</h3>
            <p className="text-sm text-muted-foreground">Title: {formData.title}</p>
            <p className="text-sm text-muted-foreground">
              Chapters: {chapters.length}
            </p>
            <p className="text-sm text-muted-foreground">
              Tags: {formData.tags.join(", ") || "None"}
            </p>
            <p className="text-sm text-muted-foreground">
              Pricing: {formData.free ? "Free" : `${formData.prizePerChapter} vouchers/chapter`}
            </p>
          </div>

          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setStep(2)}>
              Back
            </Button>
            <Button onClick={handleSubmit} isLoading={isLoading}>
              Publish Book
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
