import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Account",
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center gap-2">
          <Link href="/" className="flex items-center gap-3">
            <Image src="/logo.png" alt="Novel Nooks" width={48} height={48} unoptimized />
            <span className="text-3xl font-bold text-primary">Novel Nooks</span>
          </Link>
        </div>
        <div className="rounded-xl bg-card p-6 shadow-lg border border-border/50">
          {children}
        </div>
      </div>
    </div>
  );
}
