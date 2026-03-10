"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { fetchApi } from "@/utils/api";

interface RatingWidgetProps {
  storyId: string;
  averageRating: number;
  ratingCount: number;
  userRating?: number;
}

export default function RatingWidget({
  storyId,
  averageRating,
  ratingCount,
  userRating,
}: RatingWidgetProps) {
  const { user } = useAuth();
  const [hoveredStar, setHoveredStar] = useState(0);
  const [currentRating, setCurrentRating] = useState(userRating || 0);
  const [avgRating, setAvgRating] = useState(averageRating);
  const [count, setCount] = useState(ratingCount);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  const handleRate = async (rating: number) => {
    if (!user || isSubmitting) return;

    try {
      setIsSubmitting(true);
      setMessage("");
      const data = await fetchApi<{
        averageRating: number;
        ratingCount: number;
      }>(`/stories/${storyId}/rate`, {
        method: "PUT",
        body: JSON.stringify({ rating }),
      });
      setCurrentRating(rating);
      setAvgRating(data.averageRating);
      setCount(data.ratingCount);
      setMessage("Rating submitted!");
      setTimeout(() => setMessage(""), 2000);
    } catch (err) {
      console.error("Failed to submit rating:", err);
      setMessage("Failed to submit rating.");
      setTimeout(() => setMessage(""), 3000);
    } finally {
      setIsSubmitting(false);
    }
  };

  const displayRating = hoveredStar || currentRating;

  return (
    <div className="flex flex-col items-center gap-2">
      {/* Average rating display */}
      <div className="flex items-center gap-2">
        <span className="text-2xl font-bold text-foreground">
          {avgRating.toFixed(1)}
        </span>
        <div className="flex flex-col">
          {/* Static average stars */}
          <div className="flex">
            {[1, 2, 3, 4, 5].map((star) => (
              <svg
                key={star}
                className={`h-4 w-4 ${
                  star <= Math.round(avgRating)
                    ? "text-secondary"
                    : "text-muted-foreground/30"
                }`}
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            ))}
          </div>
          <span className="text-xs text-muted-foreground">
            {count} {count === 1 ? "rating" : "ratings"}
          </span>
        </div>
      </div>

      {/* Interactive rating */}
      {user ? (
        <div className="flex flex-col items-center gap-1">
          <p className="text-xs text-muted-foreground">
            {currentRating ? "Your rating" : "Rate this story"}
          </p>
          <div
            className="flex gap-1"
            onMouseLeave={() => setHoveredStar(0)}
          >
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onMouseEnter={() => setHoveredStar(star)}
                onClick={() => handleRate(star)}
                disabled={isSubmitting}
                className="p-0.5 transition-transform hover:scale-110 disabled:cursor-not-allowed"
                aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
              >
                <svg
                  className={`h-7 w-7 transition-colors ${
                    star <= displayRating
                      ? "text-secondary"
                      : "text-muted-foreground/30"
                  }`}
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              </button>
            ))}
          </div>
          {message && (
            <p className="text-xs font-medium text-primary">{message}</p>
          )}
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">
          Sign in to rate this story
        </p>
      )}
    </div>
  );
}
