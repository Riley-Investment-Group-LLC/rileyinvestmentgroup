"use client";

import { useState } from "react";

type CartLine = { sku: string; quantity: number };

export function AddToCartButton({ sku, disabled }: { sku: string; disabled?: boolean }) {
  const [added, setAdded] = useState(false);

  function add() {
    const cart = readCart();
    const existing = cart.find((line) => line.sku === sku);
    if (existing) existing.quantity = Math.min(20, existing.quantity + 1);
    else cart.push({ sku, quantity: 1 });
    localStorage.setItem("rig-cart", JSON.stringify(cart));
    window.dispatchEvent(new Event("rig-cart"));
    setAdded(true);
  }

  return (
    <button
      type="button"
      onClick={add}
      disabled={disabled}
      className="rounded-full bg-pine px-5 py-3 text-sm font-semibold text-paper disabled:cursor-not-allowed disabled:bg-ink/30"
    >
      {disabled ? "Unavailable" : added ? "Added to cart" : "Add to cart"}
    </button>
  );
}

function readCart(): CartLine[] {
  try {
    return JSON.parse(localStorage.getItem("rig-cart") || "[]") as CartLine[];
  } catch {
    return [];
  }
}
