import Link from "next/link";
import { CartView } from "@/components/CartView";
import { business } from "@/lib/business";
import { listProducts } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo";
import { stripeConfigured } from "@/lib/stripe";

export const metadata = pageMetadata({
  title: "Cart",
  description: "Review selected RIG hardware before checkout.",
  path: "/cart",
});

export default function CartPage() {
  if (!stripeConfigured()) {
    return (
      <div className="max-w-2xl space-y-4">
        <h1 className="font-serif text-4xl">Cart</h1>
        <p>
          Website checkout is not enabled yet, so the cart is turned off. Open a product page and use{" "}
          <span className="font-medium">Buy on eBay</span> to purchase from the matching listing.
        </p>
        <p>
          <Link href="/products" className="underline">Browse the catalog</Link>
          {" · "}
          <a href={business.ebayUrl} target="_blank" rel="noopener noreferrer" className="underline">
            Visit the eBay store
          </a>
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-4xl">Cart</h1>
      <CartView products={listProducts()} />
    </div>
  );
}
