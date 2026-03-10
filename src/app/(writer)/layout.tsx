import type { Metadata } from "next";
import Sidebar from "@/components/layout/Sidebar";
import Link from "next/link";

export const metadata: Metadata = {
  title: {
    default: "Writer Studio",
    template: "%s | Writer Studio | Novel Nooks",
  },
};

const writerItems = [
  { label: "Dashboard", href: "/dashboard", icon: "\u{1F4CA}" },
  { label: "My Books", href: "/books", icon: "\u{1F4DA}" },
  { label: "New Book", href: "/books/new", icon: "\u{270D}\u{FE0F}" },
  { label: "Earnings", href: "/earnings", icon: "\u{1F4B0}" },
];

export default function WriterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen">
      <Sidebar items={writerItems} title="Writer Studio" />
      <div className="flex-1">
        <header className="flex h-14 items-center justify-between border-b border-border px-6">
          <span className="text-sm text-muted-foreground">Writer Dashboard</span>
          <Link href="/browse" className="text-sm text-primary hover:underline">
            Back to Browse
          </Link>
        </header>
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
