import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { business } from "@/lib/business";
import { categoryLabel, listCategories, listFeaturedProducts } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: `${business.shortName} · Computer hardware, sold direct`,
  description: business.description,
  path: "/",
});

export default function HomePage() {
  const featured = listFeaturedProducts();
  const categories = listCategories();

  return (
    <div className="space-y-14">
      <section className="grid gap-8 lg:grid-cols-[1.3fr_0.7fr] lg:items-end">
        <div>
          <p className="text-sm uppercase tracking-[0.2em] text-pine">Indianapolis · Direct sales</p>
          <h1 className="mt-3 font-serif text-5xl leading-tight md:text-6xl">Computer hardware, sold direct.</h1>
          <p className="mt-5 max-w-2xl text-lg text-ink/80">
            {business.legalName} sells storage, graphics, servers, and related hardware from its own catalog.
            Browse current listings, check the specifications, and pay with the methods enabled in Stripe Checkout.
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
            <li>Clear product pages with SKU, brand, MPN, and specifications.</li>
            <li>Server-checked prices before payment.</li>
            <li>Stripe Checkout, including ACH after it is enabled in the Dashboard.</li>
            <li>Every paid order is reviewed by hand before it ships.</li>
          </ul>
        </aside>
      </section>

      <section>
        <div className="mb-5 flex items-end justify-between">
          <h2 className="font-serif text-3xl">Featured products</h2>
          <Link href="/products" className="text-sm underline">View all</Link>
        </div>
        <p className="mb-5 text-sm text-ink/70">
          Listings marked SAMPLE are placeholders for layout and checkout testing. They are not real offers.
        </p>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((product) => (
            <ProductCard key={product.sku} product={product} />
          ))}
        </div>
      </section>

      <section>
        <h2 className="font-serif text-3xl">Categories</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <Link key={category} href={`/products?category=${category}`} className="rounded-2xl border border-mist bg-white px-5 py-6 hover:border-pine">
              <p className="font-serif text-2xl">{categoryLabel(category)}</p>
              <p className="mt-2 text-sm text-ink/70">Browse {categoryLabel(category).toLowerCase()}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
