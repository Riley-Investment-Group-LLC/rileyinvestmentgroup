import { notFound } from "next/navigation";
import { AddToCartButton } from "@/components/AddToCartButton";
import { JsonLd } from "@/components/JsonLd";
import { categoryLabel, getProductBySlug, listProducts } from "@/lib/catalog";
import { publicAvailabilityLabel } from "@/lib/fulfillment";
import { formatUsd } from "@/lib/money";
import { pageMetadata, productJsonLd } from "@/lib/seo";

export function generateStaticParams() {
  return listProducts().map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return {};
  return pageMetadata({
    title: product.title,
    description: product.description,
    path: `/products/${product.slug}`,
  });
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const unavailable = product.stock_status === "out_of_stock";

  return (
    <article className="grid gap-10 lg:grid-cols-2">
      <JsonLd data={productJsonLd(product)} />
      <div className="overflow-hidden rounded-2xl border border-mist bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={product.images[0]} alt={product.title} className="w-full" />
      </div>
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm uppercase tracking-wide text-ink/60">{categoryLabel(product.category)}</p>
          {product.sample ? <span className="sample-banner">Sample listing</span> : null}
          {product.brand_owned ? <span className="sample-banner">RIG brand</span> : null}
        </div>
        <h1 className="mt-3 font-serif text-4xl">{product.title}</h1>
        <p className="mt-2 text-ink/70">{product.brand}</p>
        <p className="mt-5 text-3xl font-semibold">{formatUsd(product.price)}</p>
        <p className="mt-2 text-sm">{publicAvailabilityLabel(product)}</p>
        <p className="mt-5 text-ink/80">{product.description}</p>
        <div className="mt-6">
          <AddToCartButton sku={product.sku} disabled={unavailable} />
        </div>
        <dl className="mt-8 grid grid-cols-2 gap-3 text-sm">
          <div><dt className="text-ink/60">SKU</dt><dd>{product.sku}</dd></div>
          <div><dt className="text-ink/60">MPN</dt><dd>{product.mpn || "—"}</dd></div>
          <div><dt className="text-ink/60">UPC</dt><dd>{product.upc || "—"}</dd></div>
          <div><dt className="text-ink/60">Brand</dt><dd>{product.brand}</dd></div>
        </dl>
        <h2 className="mt-8 font-serif text-2xl">Specifications</h2>
        <dl className="mt-3 divide-y divide-mist rounded-2xl border border-mist bg-white">
          {Object.entries(product.specs).map(([key, value]) => (
            <div key={key} className="grid grid-cols-2 gap-3 px-4 py-3 text-sm">
              <dt className="text-ink/60">{key}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </article>
  );
}
