"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { formatUsd } from "@/lib/money";
import type { Product } from "@/lib/types";

type CartLine = { sku: string; quantity: number };

export function CartView({ products }: { products: Product[] }) {
  const lines = useSyncExternalStore(subscribeCart, readCart, emptyCart);
  const [error, setError] = useState("");
  const [checkingOut, setCheckingOut] = useState(false);

  const detailed = useMemo(() => {
    return lines
      .map((line) => {
        const product = products.find((item) => item.sku === line.sku);
        return product ? { ...line, product } : null;
      })
      .filter((line): line is CartLine & { product: Product } => Boolean(line));
  }, [lines, products]);

  const subtotal = detailed.reduce((sum, line) => sum + line.product.price * line.quantity, 0);

  function update(sku: string, quantity: number) {
    const next = lines
      .map((line) => (line.sku === sku ? { ...line, quantity } : line))
      .filter((line) => line.quantity > 0);
    localStorage.setItem("rig-cart", JSON.stringify(next));
    window.dispatchEvent(new Event("rig-cart"));
  }

  async function checkout() {
    setCheckingOut(true);
    setError("");
    const response = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lines: detailed.map((line) => ({ sku: line.sku, quantity: line.quantity })),
      }),
    });
    const payload = await response.json();
    if (!response.ok || !payload.url) {
      setError(payload.error || "Checkout is unavailable.");
      setCheckingOut(false);
      return;
    }
    window.location.href = payload.url;
  }

  if (detailed.length === 0) {
    return (
      <p>
        Your cart is empty. <Link href="/products" className="underline">Browse the catalog</Link>.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <ul className="divide-y divide-mist rounded-2xl border border-mist bg-white">
        {detailed.map((line) => (
          <li key={line.sku} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <Link href={`/products/${line.product.slug}`} className="font-medium hover:text-pine">
                {line.product.title}
              </Link>
              <p className="text-sm text-ink/70">{formatUsd(line.product.price)} each</p>
            </div>
            <div className="flex items-center gap-3">
              <label className="text-sm" htmlFor={`qty-${line.sku}`}>Qty</label>
              <input
                id={`qty-${line.sku}`}
                type="number"
                min={1}
                max={20}
                value={line.quantity}
                onChange={(event) => update(line.sku, Number(event.target.value))}
                className="w-20 rounded-md border border-mist px-2 py-1"
              />
              <button type="button" className="text-sm underline" onClick={() => update(line.sku, 0)}>
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-lg font-semibold">Subtotal {formatUsd(subtotal)}</p>
        <button
          type="button"
          onClick={checkout}
          disabled={checkingOut}
          className="rounded-full bg-pine px-5 py-3 text-sm font-semibold text-paper"
        >
          {checkingOut ? "Starting checkout…" : "Checkout"}
        </button>
      </div>
      <p className="text-sm text-ink/70">
        Prices and availability are confirmed on the server before Stripe Checkout opens. Stripe shows the payment methods enabled for this account. Tax is calculated at checkout when Stripe Tax is enabled. Bank payments, when offered, can take several business days to clear.
      </p>
      {error ? <p className="text-sm text-red-800">{error}</p> : null}
    </div>
  );
}

function subscribeCart(onStoreChange: () => void) {
  window.addEventListener("rig-cart", onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener("rig-cart", onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

let cachedRaw = "[]";
let cachedLines: CartLine[] = [];
const emptyLines: CartLine[] = [];

function readCart(): CartLine[] {
  const raw = localStorage.getItem("rig-cart") || "[]";
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      cachedLines = JSON.parse(raw) as CartLine[];
    } catch {
      cachedLines = [];
    }
  }
  return cachedLines;
}

function emptyCart(): CartLine[] {
  return emptyLines;
}
