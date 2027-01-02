"use client";

import { useMemo, useState } from "react";
import { categoryLabel } from "@/lib/catalog";
import type { Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";

export function CatalogBrowser({
  products,
  categories,
  initialCategory = "",
}: {
  products: Product[];
  categories: string[];
  initialCategory?: string;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [stock, setStock] = useState("");
  const [brandOwned, setBrandOwned] = useState(false);
  const hasBrandOwned = products.some((product) => product.brand_owned);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return products.filter((product) => {
      if (category && product.category !== category) return false;
      if (stock && product.stock_status !== stock) return false;
      if (brandOwned && !product.brand_owned) return false;
      if (!needle) return true;
      return [product.title, product.brand, product.sku, product.mpn, product.category]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [products, query, category, stock, brandOwned]);

  return (
    <div className="space-y-6">
      <form className="grid gap-3 rounded-2xl border border-mist bg-white p-4 md:grid-cols-4" onSubmit={(event) => event.preventDefault()}>
        <label className="text-sm md:col-span-2">
          Search
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Title, brand, SKU, or MPN"
            className="mt-1 w-full rounded-md border border-mist px-3 py-2"
          />
        </label>
        <label className="text-sm">
          Category
          <select value={category} onChange={(event) => setCategory(event.target.value)} className="mt-1 w-full rounded-md border border-mist px-3 py-2">
            <option value="">All categories</option>
            {categories.map((item) => (
              <option key={item} value={item}>{categoryLabel(item)}</option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          Availability
          <select value={stock} onChange={(event) => setStock(event.target.value)} className="mt-1 w-full rounded-md border border-mist px-3 py-2">
            <option value="">Any</option>
            <option value="in_stock">In stock</option>
            <option value="low_stock">Low stock</option>
            <option value="preorder">Available to order</option>
            <option value="out_of_stock">Out of stock</option>
          </select>
        </label>
        {hasBrandOwned ? (
          <label className="flex items-center gap-2 text-sm md:col-span-4">
            <input type="checkbox" checked={brandOwned} onChange={(event) => setBrandOwned(event.target.checked)} />
            RIG brand only
          </label>
        ) : null}
      </form>
      <p className="text-sm text-ink/70">{filtered.length} product{filtered.length === 1 ? "" : "s"}</p>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((product) => (
          <ProductCard key={product.sku} product={product} />
        ))}
      </div>
    </div>
  );
}
