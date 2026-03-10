"use client";

import { useState } from "react";

interface StarRatingProps {
  rating: number;
  maxStars?: number;
  onRate?: (rating: number) => void;
  readonly?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

function StarRating({
  rating,
  maxStars = 5,
  onRate,
  readonly = false,
  size = "md",
  className = "",
}: StarRatingProps) {
  const [hovered, setHovered] = useState<number | null>(null);

  const sizes = {
    sm: "h-4 w-4",
    md: "h-5 w-5",
    lg: "h-7 w-7",
  };

  const interactive = !readonly && !!onRate;
  const displayRating = hovered ?? rating;

  return (
    <div
      className={`inline-flex items-center gap-0.5 ${className}`}
      onMouseLeave={() => interactive && setHovered(null)}
      role={interactive ? "radiogroup" : "img"}
      aria-label={`Rating: ${rating} out of ${maxStars}`}
    >
      {Array.from({ length: maxStars }, (_, i) => {
        const starValue = i + 1;
        const filled = displayRating >= starValue;
        const halfFilled =
          !filled && displayRating >= starValue - 0.5;

        return (
          <button
            key={i}
            type="button"
            className={`${
              interactive
                ? "cursor-pointer hover:scale-110"
                : "cursor-default"
            } transition-transform focus:outline-none ${
              interactive ? "focus:ring-1 focus:ring-primary/50 rounded" : ""
            }`}
            onClick={() => interactive && onRate(starValue)}
            onMouseEnter={() => interactive && setHovered(starValue)}
            disabled={!interactive}
            aria-label={`${starValue} star${starValue > 1 ? "s" : ""}`}
            tabIndex={interactive ? 0 : -1}
          >
            <svg
              className={`${sizes[size]} ${
                filled
                  ? "text-yellow-400"
                  : halfFilled
                  ? "text-yellow-400"
                  : "text-muted-foreground/30"
              }`}
              viewBox="0 0 24 24"
              fill={filled || halfFilled ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth={1.5}
            >
              {halfFilled ? (
                <>
                  <defs>
                    <clipPath id={`half-${i}`}>
                      <rect x="0" y="0" width="12" height="24" />
                    </clipPath>
                  </defs>
                  <path
                    d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.5}
                  />
                  <path
                    d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
                    fill="currentColor"
                    clipPath={`url(#half-${i})`}
                  />
                </>
              ) : (
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              )}
            </svg>
          </button>
        );
      })}
    </div>
  );
}

StarRating.displayName = "StarRating";
export default StarRating;
