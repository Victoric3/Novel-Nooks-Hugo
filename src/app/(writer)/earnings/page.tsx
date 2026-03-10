"use client";

import { useAuth } from "@/context/AuthContext";

export default function EarningsPage() {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Earnings</h1>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-6">
          <p className="text-sm text-muted-foreground">Total Coins Earned</p>
          <p className="text-4xl font-bold text-primary">{user.coins}</p>
          <p className="mt-2 text-xs text-muted-foreground">
            From reader gifts and chapter sales
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-6">
          <p className="text-sm text-muted-foreground">Voucher Balance</p>
          <p className="text-4xl font-bold text-secondary">{user.vouchers}</p>
          <p className="mt-2 text-xs text-muted-foreground">
            +10 daily bonus vouchers
          </p>
        </div>
      </div>

      <div className="mt-8 rounded-xl border border-border bg-card p-6">
        <h2 className="mb-4 text-lg font-bold">How Earnings Work</h2>
        <ul className="space-y-3 text-sm text-muted-foreground">
          <li className="flex gap-3">
            <span className="text-primary">1.</span>
            Readers can gift you coins directly from your book pages.
          </li>
          <li className="flex gap-3">
            <span className="text-primary">2.</span>
            When readers purchase chapters with vouchers, it contributes to your book&apos;s ranking.
          </li>
          <li className="flex gap-3">
            <span className="text-primary">3.</span>
            You can convert coins to vouchers at a rate of 1 coin = 10 vouchers.
          </li>
          <li className="flex gap-3">
            <span className="text-primary">4.</span>
            Higher-ranked books get more visibility, leading to more reads and gifts.
          </li>
        </ul>
      </div>
    </div>
  );
}
