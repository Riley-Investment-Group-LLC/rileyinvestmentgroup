import { CatalogBrowser } from "@/components/CatalogBrowser";
import { listCategories, listProducts } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Products",
  description: "Browse the RIG computer hardware catalog by category, availability, and brand.",
  path: "/products",
});

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl">Products</h1>
        <p className="mt-3 max-w-2xl text-ink/80">
          Search the catalog by name, brand, SKU, or part number. Sample listings are labeled and are not for sale as real inventory.
        </p>
      </div>
      <CatalogBrowser
        products={listProducts()}
        categories={listCategories()}
        initialCategory={params.category || ""}
      />
    </div>
  );
}
