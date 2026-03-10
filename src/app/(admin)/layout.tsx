import type { Metadata } from "next";
import Sidebar from "@/components/layout/Sidebar";
import Link from "next/link";

export const metadata: Metadata = {
  title: {
    default: "Admin Panel",
    template: "%s | Admin | Novel Nooks",
  },
};

const adminItems = [
  { label: "Dashboard", href: "/admin", icon: "\u{1F4CA}" },
  { label: "Users", href: "/admin/users", icon: "\u{1F465}" },
  { label: "Books", href: "/admin/books", icon: "\u{1F4DA}" },
  { label: "Featured", href: "/admin/featured", icon: "\u{2B50}" },
  { label: "Settings", href: "/admin/settings", icon: "\u{2699}\u{FE0F}" },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen">
      <Sidebar items={adminItems} title="Admin Panel" />
      <div className="flex-1">
        <header className="flex h-14 items-center justify-between border-b border-border px-6">
          <span className="text-sm text-muted-foreground">Admin Dashboard</span>
          <Link href="/browse" className="text-sm text-primary hover:underline">
            Back to Browse
          </Link>
        </header>
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
