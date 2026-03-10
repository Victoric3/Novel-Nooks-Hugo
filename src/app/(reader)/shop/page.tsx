"use client";

import { Suspense, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Button from "@/components/ui/Button";
import { COIN_PACKS } from "@/utils/constants";

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="animate-pulse h-64 rounded bg-muted" />}>
      <ShopContent />
    </Suspense>
  );
}

function ShopContent() {
  const { user, refreshUser } = useAuth();
  const searchParams = useSearchParams();
  const shouldVerify = searchParams.get("verify");
  const reference = searchParams.get("reference");
  const [buying, setBuying] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [convertCoins, setConvertCoins] = useState("");
  const [converting, setConverting] = useState(false);

  // Verify payment if redirected from Paystack
  useEffect(() => {
    if (shouldVerify && reference) {
      const verify = async () => {
        try {
          const res = await fetch(`/api/payment/verify?reference=${reference}`, {
            credentials: "include",
          });
          const data = await res.json();
          if (data.success) {
            setMessage(data.message);
            await refreshUser();
          } else {
            setMessage(data.errorMessage);
          }
        } catch {
          setMessage("Verification failed");
        }
      };
      verify();
    }
  }, [shouldVerify, reference, refreshUser]);

  const handleBuy = async (packId: string) => {
    setBuying(packId);
    setMessage("");
    try {
      const res = await fetch("/api/payment/initialize", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packId }),
      });
      const data = await res.json();
      if (data.success) {
        window.location.href = data.data.authorization_url;
      } else {
        setMessage(data.errorMessage);
      }
    } catch {
      setMessage("Failed to initialize payment");
    } finally {
      setBuying(null);
    }
  };

  const handleConvert = async () => {
    const coins = parseInt(convertCoins);
    if (!coins || coins < 1) return;
    setConverting(true);
    setMessage("");
    try {
      const res = await fetch("/api/premium/convert", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ coins }),
      });
      const data = await res.json();
      if (data.success) {
        setMessage(data.message);
        await refreshUser();
        setConvertCoins("");
      } else {
        setMessage(data.errorMessage);
      }
    } catch {
      setMessage("Conversion failed");
    } finally {
      setConverting(false);
    }
  };

  if (!user) return null;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-2 text-3xl font-bold">Coin Shop</h1>
      <p className="mb-8 text-muted-foreground">
        Buy coins to support your favorite authors and unlock chapters.
      </p>

      {/* Balance */}
      <div className="mb-8 grid grid-cols-2 gap-4">
        <div className="rounded-xl border border-border bg-card p-6 text-center">
          <p className="text-3xl font-bold text-secondary">{user.vouchers}</p>
          <p className="text-sm text-muted-foreground">Vouchers</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-6 text-center">
          <p className="text-3xl font-bold text-primary">{user.coins}</p>
          <p className="text-sm text-muted-foreground">Coins</p>
        </div>
      </div>

      {message && (
        <div className="mb-6 rounded-lg bg-success/10 p-3 text-sm text-success">
          {message}
        </div>
      )}

      {/* Coin packs */}
      <h2 className="mb-4 text-xl font-bold">Buy Coins</h2>
      <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        {COIN_PACKS.map((pack) => (
          <div
            key={pack.id}
            className="rounded-xl border border-border bg-card p-4 text-center"
          >
            <p className="text-2xl font-bold text-primary">{pack.coins.toLocaleString()}</p>
            <p className="text-sm text-muted-foreground">coins</p>
            <p className="mt-2 text-lg font-bold">
              &#x20A6;{pack.price.toLocaleString()}
            </p>
            <Button
              className="mt-3 w-full"
              size="sm"
              isLoading={buying === pack.id}
              onClick={() => handleBuy(pack.id)}
            >
              Buy
            </Button>
          </div>
        ))}
      </div>

      {/* Convert coins to vouchers */}
      <h2 className="mb-4 text-xl font-bold">Convert Coins to Vouchers</h2>
      <div className="rounded-xl border border-border bg-card p-6">
        <p className="mb-4 text-sm text-muted-foreground">
          1 coin = 10 vouchers. You have {user.coins} coins.
        </p>
        <div className="flex gap-3">
          <input
            type="number"
            placeholder="Coins to convert"
            value={convertCoins}
            onChange={(e) => setConvertCoins(e.target.value)}
            min="1"
            max={user.coins}
            className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm"
          />
          <Button onClick={handleConvert} isLoading={converting}>
            Convert
          </Button>
        </div>
        {convertCoins && parseInt(convertCoins) > 0 && (
          <p className="mt-2 text-sm text-muted-foreground">
            You&apos;ll get{" "}
            <span className="font-bold text-secondary">
              {parseInt(convertCoins) * 10} vouchers
            </span>
          </p>
        )}
      </div>
    </div>
  );
}
