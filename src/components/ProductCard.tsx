import Link from "next/link";
import { categoryLabel } from "@/lib/catalog";
import { publicAvailabilityLabel } from "@/lib/fulfillment";
import { formatUsd } from "@/lib/money";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link href={`/products/${product.slug}`} className="group block overflow-hidden rounded-2xl border border-mist bg-white">
      <div className="aspect-[4/3] bg-mist">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={product.images[0]} alt="" className="h-full w-full object-cover" />
      </div>
      <div className="space-y-2 p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs uppercase tracking-wide text-ink/60">{categoryLabel(product.category)}</p>
          {product.sample ? <span className="sample-banner">Sample</span> : null}
        </div>
        <h3 className="font-serif text-xl leading-snug group-hover:text-pine">{product.title}</h3>
        <p className="text-sm text-ink/70">{product.brand}</p>
        <div className="flex items-center justify-between pt-2">
          <p className="font-semibold">{formatUsd(product.price)}</p>
          <p className="text-sm text-ink/70">{publicAvailabilityLabel(product)}</p>
        </div>
      </div>
    </Link>
  );
}
