import Link from "next/link";
import Image from "next/image";

export default function Footer() {
  return (
    <footer className="border-t border-border/50 bg-muted/30 py-8">
      <div className="mx-auto max-w-7xl px-4">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2">
              <Image src="/icon.png" alt="Novel Nooks" width={28} height={28} unoptimized />
              <h3 className="text-lg font-bold text-primary">Novel Nooks</h3>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              Discover and read amazing stories from talented writers around the world.
            </p>
          </div>
          <div>
            <h4 className="mb-3 text-sm font-semibold">Explore</h4>
            <div className="space-y-2">
              <Link href="/browse" className="block text-sm text-muted-foreground hover:text-foreground">
                Browse Stories
              </Link>
              <Link href="/browse?section=trending" className="block text-sm text-muted-foreground hover:text-foreground">
                Trending
              </Link>
              <Link href="/browse?section=free" className="block text-sm text-muted-foreground hover:text-foreground">
                Free Stories
              </Link>
            </div>
          </div>
          <div>
            <h4 className="mb-3 text-sm font-semibold">For Writers</h4>
            <div className="space-y-2">
              <Link href="/dashboard" className="block text-sm text-muted-foreground hover:text-foreground">
                Writer Dashboard
              </Link>
              <Link href="/books/new" className="block text-sm text-muted-foreground hover:text-foreground">
                Publish a Story
              </Link>
            </div>
          </div>
        </div>
        <div className="mt-8 border-t border-border/50 pt-4 text-center text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} Novel Nooks. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
