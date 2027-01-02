import catalogJson from "../../data/catalog.json";
import { isFulfillmentMethod } from "./fulfillment";
import { STOCK_STATUSES, type CatalogFile, type Product, type StockStatus } from "./types";

const FORBIDDEN_KEYS = [
  "cost",
  "unit_cost",
  "wholesale",
  "wholesale_cost",
  "distributor_cost",
  "cogs",
  "margin",
  "profit",
];

export function assertNoCostFields(value: unknown, path = "catalog"): void {
  if (Array.isArray(value)) {
    value.forEach((item, index) => assertNoCostFields(item, `${path}[${index}]`));
    return;
  }
  if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      if (FORBIDDEN_KEYS.includes(key.toLowerCase())) {
        throw new Error(`Catalog must not include internal field "${key}" at ${path}`);
      }
      assertNoCostFields(child, `${path}.${key}`);
    }
  }
}

function isStockStatus(value: string): value is StockStatus {
  return (STOCK_STATUSES as readonly string[]).includes(value);
}

export function validateProduct(product: Product): void {
  if (!product.sku || !product.slug || !product.title) {
    throw new Error("Each product needs sku, slug, and title.");
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(product.slug)) {
    throw new Error(`Invalid slug for ${product.sku}`);
  }
  if (!(product.price > 0)) {
    throw new Error(`Price must be greater than zero for ${product.sku}`);
  }
  if (!Array.isArray(product.images) || product.images.length === 0) {
    throw new Error(`Product ${product.sku} needs at least one image.`);
  }
  if (!isStockStatus(product.stock_status)) {
    throw new Error(`Invalid stock_status for ${product.sku}`);
  }
  if (!isFulfillmentMethod(product.fulfillment)) {
    throw new Error(`Invalid fulfillment for ${product.sku}`);
  }
}

export function loadCatalog(): CatalogFile {
  const catalog = catalogJson as unknown as CatalogFile;
  assertNoCostFields(catalog);
  if (catalog.currency !== "USD") {
    throw new Error("Catalog currency must be USD.");
  }
  const skus = new Set<string>();
  const slugs = new Set<string>();
  for (const product of catalog.products) {
    validateProduct(product);
    if (skus.has(product.sku) || slugs.has(product.slug)) {
      throw new Error(`Duplicate sku or slug: ${product.sku}`);
    }
    skus.add(product.sku);
    slugs.add(product.slug);
  }
  return catalog;
}

export function listProducts(): Product[] {
  return loadCatalog().products;
}

export function getProductBySlug(slug: string): Product | undefined {
  return listProducts().find((product) => product.slug === slug);
}

export function getProductBySku(sku: string): Product | undefined {
  return listProducts().find((product) => product.sku === sku);
}

export function listCategories(): string[] {
  return [...new Set(listProducts().map((product) => product.category))].sort();
}

export function listFeaturedProducts(): Product[] {
  return listProducts().filter((product) => product.featured);
}

export function searchProducts(options: {
  query?: string;
  category?: string;
  stock?: string;
  brandOwned?: boolean;
}): Product[] {
  const query = options.query?.trim().toLowerCase() ?? "";
  return listProducts().filter((product) => {
    if (options.category && product.category !== options.category) return false;
    if (options.stock && product.stock_status !== options.stock) return false;
    if (options.brandOwned && !product.brand_owned) return false;
    if (!query) return true;
    const haystack = [product.title, product.brand, product.sku, product.mpn, product.upc, product.category, product.description]
      .join(" ")
      .toLowerCase();
    return haystack.includes(query);
  });
}

const CATEGORY_LABELS: Record<string, string> = {
  "nvme-ssd": "NVMe SSDs",
  "portable-ssd": "Portable SSDs",
  "memory-card": "Memory cards",
};

export function categoryLabel(category: string): string {
  if (CATEGORY_LABELS[category]) return CATEGORY_LABELS[category];
  return category
    .split(/[-_]/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
