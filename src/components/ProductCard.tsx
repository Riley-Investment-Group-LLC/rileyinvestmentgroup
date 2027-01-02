import Image from "next/image";
import Link from "next/link";
import { categoryLabel } from "@/lib/catalog";
import { publicAvailabilityLabel } from "@/lib/fulfillment";
import { formatUsd } from "@/lib/money";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link href={`/products/${product.slug}`} className="group block overflow-hidden rounded-2xl border border-mist bg-white">
      <div className="relative aspect-[4/3] bg-white">
        <Image
          src={product.images[0]}
          alt={product.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-contain p-4"
        />
      </div>
      <div className="space-y-2 p-4">
        <p className="text-xs uppercase tracking-wide text-ink/60">{categoryLabel(product.category)}</p>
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
