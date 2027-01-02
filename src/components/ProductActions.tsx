import { AddToCartButton } from "@/components/AddToCartButton";
import type { Product } from "@/lib/types";

export function ProductActions({
  product,
  checkoutEnabled,
}: {
  product: Product;
  checkoutEnabled: boolean;
}) {
  const unavailable = product.stock_status === "out_of_stock";
  const ebayUrl = product.ebay_url;

  if (!checkoutEnabled) {
    return (
      <div className="space-y-3">
        {ebayUrl ? (
          <a
            href={ebayUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex rounded-full bg-pine px-5 py-3 text-sm font-semibold text-paper"
          >
            Buy on eBay
          </a>
        ) : (
          <p className="text-sm text-ink/70">This listing is not available for purchase on this site yet.</p>
        )}
        <p className="text-sm text-ink/70">
          Website checkout is not enabled yet. Purchase this item on eBay. Shipping and returns follow the eBay listing.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <AddToCartButton sku={product.sku} disabled={unavailable} />
        {ebayUrl ? (
          <a
            href={ebayUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex rounded-full border border-ink px-5 py-3 text-sm font-semibold"
          >
            Buy on eBay
          </a>
        ) : null}
      </div>
    </div>
  );
}
