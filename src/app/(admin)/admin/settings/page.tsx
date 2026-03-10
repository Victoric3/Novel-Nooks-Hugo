"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import {
  FREE_CHAPTERS,
  DEFAULT_PRIZE_PER_CHAPTER,
  DAILY_VOUCHER_BONUS,
  SIGNUP_VOUCHER_BONUS,
  VOUCHERS_PER_COIN,
} from "@/utils/constants";

export default function AdminSettingsPage() {
  const [settings] = useState({
    freeChapters: FREE_CHAPTERS,
    defaultPrizePerChapter: DEFAULT_PRIZE_PER_CHAPTER,
    dailyVoucherBonus: DAILY_VOUCHER_BONUS,
    signupVoucherBonus: SIGNUP_VOUCHER_BONUS,
    vouchersPerCoin: VOUCHERS_PER_COIN,
  });

  const [adjustCoins, setAdjustCoins] = useState({ userId: "", amount: 0 });
  const [adjustVouchers, setAdjustVouchers] = useState({ userId: "", amount: 0 });
  const [message, setMessage] = useState("");

  const handleAdjustCoins = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    try {
      const res = await fetch("/api/premium/coins", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(adjustCoins),
      });
      const data = await res.json();
      if (data.success) {
        setMessage("Coins adjusted successfully!");
        setAdjustCoins({ userId: "", amount: 0 });
      } else {
        setMessage(data.errorMessage || "Failed to adjust coins");
      }
    } catch {
      setMessage("Failed to adjust coins");
    }
  };

  const handleAdjustVouchers = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    try {
      const res = await fetch("/api/premium/vouchers", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(adjustVouchers),
      });
      const data = await res.json();
      if (data.success) {
        setMessage("Vouchers adjusted successfully!");
        setAdjustVouchers({ userId: "", amount: 0 });
      } else {
        setMessage(data.errorMessage || "Failed to adjust vouchers");
      }
    } catch {
      setMessage("Failed to adjust vouchers");
    }
  };

  return (
    <div className="max-w-2xl">
      <h1 className="mb-6 text-2xl font-bold">Platform Settings</h1>

      {message && (
        <div className="mb-4 rounded-lg bg-primary/10 p-3 text-sm text-primary">
          {message}
        </div>
      )}

      {/* Current Settings (read-only, from constants) */}
      <div className="mb-8 rounded-xl border border-border bg-card p-6">
        <h2 className="mb-4 text-lg font-semibold">Platform Constants</h2>
        <p className="mb-2 text-xs text-muted-foreground">
          These values are configured in the codebase. To change them, update{" "}
          <code className="rounded bg-muted px-1">src/utils/constants.ts</code>.
        </p>
        <div className="space-y-3">
          <div className="flex justify-between border-b border-border pb-2">
            <span className="text-sm text-muted-foreground">Free Chapters per Book</span>
            <span className="font-medium">{settings.freeChapters}</span>
          </div>
          <div className="flex justify-between border-b border-border pb-2">
            <span className="text-sm text-muted-foreground">Default Price per Chapter</span>
            <span className="font-medium">{settings.defaultPrizePerChapter} vouchers</span>
          </div>
          <div className="flex justify-between border-b border-border pb-2">
            <span className="text-sm text-muted-foreground">Daily Voucher Bonus</span>
            <span className="font-medium">{settings.dailyVoucherBonus} vouchers</span>
          </div>
          <div className="flex justify-between border-b border-border pb-2">
            <span className="text-sm text-muted-foreground">Signup Voucher Bonus</span>
            <span className="font-medium">{settings.signupVoucherBonus} vouchers</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-muted-foreground">Coins to Voucher Rate</span>
            <span className="font-medium">1 coin = {settings.vouchersPerCoin} vouchers</span>
          </div>
        </div>
      </div>

      {/* Adjust Coins */}
      <div className="mb-8 rounded-xl border border-border bg-card p-6">
        <h2 className="mb-4 text-lg font-semibold">Adjust User Coins</h2>
        <form onSubmit={handleAdjustCoins} className="space-y-3">
          <Input
            label="User ID"
            value={adjustCoins.userId}
            onChange={(e) =>
              setAdjustCoins((prev) => ({ ...prev, userId: e.target.value }))
            }
            placeholder="Enter user ID"
            required
          />
          <Input
            label="Amount (positive to add, negative to deduct)"
            type="number"
            value={adjustCoins.amount}
            onChange={(e) =>
              setAdjustCoins((prev) => ({
                ...prev,
                amount: parseInt(e.target.value) || 0,
              }))
            }
            required
          />
          <Button type="submit">Adjust Coins</Button>
        </form>
      </div>

      {/* Adjust Vouchers */}
      <div className="rounded-xl border border-border bg-card p-6">
        <h2 className="mb-4 text-lg font-semibold">Adjust User Vouchers</h2>
        <form onSubmit={handleAdjustVouchers} className="space-y-3">
          <Input
            label="User ID"
            value={adjustVouchers.userId}
            onChange={(e) =>
              setAdjustVouchers((prev) => ({ ...prev, userId: e.target.value }))
            }
            placeholder="Enter user ID"
            required
          />
          <Input
            label="Amount (positive to add, negative to deduct)"
            type="number"
            value={adjustVouchers.amount}
            onChange={(e) =>
              setAdjustVouchers((prev) => ({
                ...prev,
                amount: parseInt(e.target.value) || 0,
              }))
            }
            required
          />
          <Button type="submit">Adjust Vouchers</Button>
        </form>
      </div>
    </div>
  );
}
