"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { business } from "@/lib/business";

const links = [
  { href: "/products", label: "Products" },
  { href: "/about", label: "About" },
  { href: "/blog", label: "Articles" },
  { href: "/contact", label: "Contact" },
];

export function Header({ checkoutEnabled }: { checkoutEnabled: boolean }) {
  const count = useSyncExternalStore(subscribeCart, readCount, () => 0);

  return (
    <header className="border-b border-mist bg-paper/95">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
        <Link href="/" className="flex items-baseline gap-3">
          <span className="font-serif text-2xl tracking-tight">{business.shortName}</span>
          <span className="hidden text-sm text-ink/70 sm:inline">{business.legalName}</span>
        </Link>
        <nav className="flex flex-wrap items-center gap-4 text-sm">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-pine">
              {link.label}
            </Link>
          ))}
          {checkoutEnabled ? (
            <Link href="/cart" className="whitespace-nowrap rounded-full bg-ink px-3 py-1.5 text-paper">
              Cart{count ? ` (${count})` : ""}
            </Link>
          ) : (
            <a
              href={business.ebayUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="whitespace-nowrap rounded-full bg-ink px-3 py-1.5 text-paper"
            >
              eBay store
            </a>
          )}
        </nav>
      </div>
    </header>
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

function readCount() {
  try {
    const cart = JSON.parse(localStorage.getItem("rig-cart") || "[]") as Array<{ quantity: number }>;
    return cart.reduce((sum, line) => sum + line.quantity, 0);
  } catch {
    return 0;
  }
}
