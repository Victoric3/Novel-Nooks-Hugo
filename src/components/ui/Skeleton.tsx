"use client";

import { HTMLAttributes, forwardRef } from "react";

interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "text" | "circular" | "rectangular";
}

const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(
  ({ className = "", variant = "text", ...props }, ref) => {
    const baseStyles = "animate-pulse bg-muted";

    const variants = {
      text: "h-4 w-full rounded",
      circular: "h-10 w-10 rounded-full",
      rectangular: "h-24 w-full rounded-lg",
    };

    return (
      <div
        ref={ref}
        className={`${baseStyles} ${variants[variant]} ${className}`}
        aria-hidden="true"
        {...props}
      />
    );
  }
);

Skeleton.displayName = "Skeleton";
export default Skeleton;
