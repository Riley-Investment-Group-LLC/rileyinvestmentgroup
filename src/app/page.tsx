import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { business } from "@/lib/business";
import { categoryLabel, listCategories, listFeaturedProducts } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo";
import { stripeConfigured } from "@/lib/stripe";

export const metadata = pageMetadata({
  title: `${business.shortName} · Storage hardware, sold direct`,
  description: business.description,
  path: "/",
});

export default function HomePage() {
  const featured = listFeaturedProducts();
  const categories = listCategories();
  const checkoutEnabled = stripeConfigured();

  return (
    <div className="space-y-14">
      <section className="grid gap-8 lg:grid-cols-[1.3fr_0.7fr] lg:items-end">
        <div>
          <p className="text-sm uppercase tracking-[0.2em] text-pine">Indianapolis · Direct sales</p>
          <h1 className="mt-3 font-serif text-5xl leading-tight md:text-6xl">Storage hardware, sold direct.</h1>
          <p className="mt-5 max-w-2xl text-lg text-ink/80">
            {business.legalName} sells NVMe SSDs, portable SSDs, and memory cards from its own stock.
            Browse current listings, check the specifications, and{" "}
            {checkoutEnabled
              ? "pay with the methods enabled in Stripe Checkout."
              : "buy through the matching eBay listing while website checkout is being set up."}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/products" className="rounded-full bg-pine px-5 py-3 text-sm font-semibold text-paper">
              Shop the catalog
            </Link>
            <Link href="/contact" className="rounded-full border border-ink px-5 py-3 text-sm font-semibold">
              Ask about an order
            </Link>
          </div>
        </div>
        <aside className="rounded-2xl border border-mist bg-white p-6">
          <p className="font-serif text-2xl">Why buy here</p>
          <ul className="mt-4 space-y-3 text-sm text-ink/80">
            <li>Own-stock NVMe SSDs, portable SSDs, and memory cards with published specifications.</li>
            <li>Prices match the current eBay listings.</li>
            {checkoutEnabled ? (
              <li>Stripe Checkout, including ACH after it is enabled in the Dashboard.</li>
            ) : (
              <li>Each product page links to the eBay listing for purchase.</li>
            )}
            <li>
              Need GPUs, servers, or other hardware in volume?{" "}
              <Link href="/contact" className="underline">Contact us</Link> for bulk and B2B inquiries.
            </li>
          </ul>
        </aside>
      </section>

      <section>
        <div className="mb-5 flex items-end justify-between">
          <h2 className="font-serif text-3xl">Featured products</h2>
          <Link href="/products" className="text-sm underline">View all</Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((product) => (
            <ProductCard key={product.sku} product={product} />
          ))}
        </div>
      </section>

      <section>
        <h2 className="font-serif text-3xl">Categories</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <Link key={category} href={`/products?category=${category}`} className="rounded-2xl border border-mist bg-white px-5 py-6 hover:border-pine">
              <p className="font-serif text-2xl">{categoryLabel(category)}</p>
              <p className="mt-2 text-sm text-ink/70">Browse {categoryLabel(category)}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
