"use client";

import { useState } from "react";
import Image from "next/image";

interface AvatarProps {
  src?: string | null;
  alt: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function Avatar({ src, alt, size = "md", className = "" }: AvatarProps) {
  const [hasError, setHasError] = useState(false);

  const sizes = {
    sm: "h-8 w-8 text-xs",
    md: "h-10 w-10 text-sm",
    lg: "h-14 w-14 text-base",
  };

  const imageSizes = {
    sm: 32,
    md: 40,
    lg: 56,
  };

  const showImage = src && !hasError;

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-muted-foreground font-medium ${sizes[size]} ${className}`}
    >
      {showImage ? (
        <Image
          src={src}
          alt={alt}
          width={imageSizes[size]}
          height={imageSizes[size]}
          className="h-full w-full object-cover"
          onError={() => setHasError(true)}
        />
      ) : (
        <span aria-label={alt}>{getInitials(alt)}</span>
      )}
    </div>
  );
}

Avatar.displayName = "Avatar";
export default Avatar;
