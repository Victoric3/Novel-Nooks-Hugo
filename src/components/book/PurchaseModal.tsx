"use client";

import { useState } from "react";
import { fetchApi } from "@/utils/api";
import Button from "@/components/ui/Button";

interface PurchaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  storyTitle: string;
  chapterIndex: number;
  chapterTitle: string;
  prizePerChapter: number;
  userVouchers: number;
  onPurchase: () => void;
}

export default function PurchaseModal({
  isOpen,
  onClose,
  storyTitle,
  chapterIndex,
  chapterTitle,
  prizePerChapter,
  userVouchers,
  onPurchase,
}: PurchaseModalProps) {
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const canAfford = userVouchers >= prizePerChapter;
  const remainingBalance = userVouchers - prizePerChapter;

  const handlePurchase = async () => {
    if (!canAfford) return;

    try {
      setIsPurchasing(true);
      setError("");
      await fetchApi("/premium/purchase", {
        method: "POST",
        body: JSON.stringify({ chapterIndex }),
      });
      onPurchase();
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Purchase failed. Please try again."
      );
    } finally {
      setIsPurchasing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative z-10 w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-xl">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-muted-foreground transition-colors hover:text-foreground"
          aria-label="Close"
        >
          <svg
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>

        {/* Header */}
        <div className="mb-6">
          <h2 className="text-lg font-bold text-foreground">
            Unlock Chapter
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {storyTitle}
          </p>
        </div>

        {/* Chapter info */}
        <div className="mb-6 rounded-lg bg-muted p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-foreground">
                Chapter {chapterIndex}
              </p>
              <p className="text-xs text-muted-foreground">
                {chapterTitle}
              </p>
            </div>
            <div className="flex items-center gap-1 rounded-full bg-secondary/10 px-3 py-1">
              <svg
                className="h-4 w-4 text-secondary"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"
                />
              </svg>
              <span className="text-sm font-semibold text-secondary">
                {prizePerChapter} V
              </span>
            </div>
          </div>
        </div>

        {/* Balance breakdown */}
        <div className="mb-6 space-y-2 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Your balance</span>
            <span className="font-medium text-foreground">
              {userVouchers} Vouchers
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Cost</span>
            <span className="font-medium text-destructive">
              -{prizePerChapter} Vouchers
            </span>
          </div>
          <hr className="border-border" />
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Remaining</span>
            <span
              className={`font-semibold ${
                canAfford ? "text-foreground" : "text-destructive"
              }`}
            >
              {canAfford ? `${remainingBalance} Vouchers` : "Insufficient balance"}
            </span>
          </div>
        </div>

        {/* Error */}
        {error && (
          <p className="mb-4 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        )}

        {/* Actions */}
        <div className="flex gap-3">
          <Button
            variant="outline"
            className="flex-1"
            onClick={onClose}
            disabled={isPurchasing}
          >
            Cancel
          </Button>
          {canAfford ? (
            <Button
              className="flex-1"
              onClick={handlePurchase}
              isLoading={isPurchasing}
            >
              Unlock Chapter
            </Button>
          ) : (
            <Button
              className="flex-1"
              onClick={() => {
                onClose();
                window.location.href = "/shop";
              }}
            >
              Get Vouchers
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
