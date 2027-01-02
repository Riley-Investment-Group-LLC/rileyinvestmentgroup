import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { assertNoCostFields, listProducts, loadCatalog, searchProducts } from "../src/lib/catalog";
import { quoteCheckout } from "../src/lib/checkout";
import { getFulfillmentAdapter } from "../src/lib/fulfillment";
import type { Product } from "../src/lib/types";

describe("catalog", () => {
  it("loads the own-stock catalog without cost fields or sample listings", () => {
    const catalog = loadCatalog();
    expect(catalog.products).toHaveLength(9);
    expect(catalog.products.every((product) => product.fulfillment === "own_stock")).toBe(true);
    expect(catalog.products.every((product) => !product.sample)).toBe(true);
    expect(catalog.products.every((product) => Boolean(product.ebay_url))).toBe(true);
    expect(JSON.stringify(catalog).toLowerCase()).not.toMatch(/sample|placeholder|lorem|demo/);
    assertNoCostFields(catalog);
    expect(JSON.stringify(catalog)).not.toMatch(/"cost"|distributor_cost|margin|quantityAvailable/);
  });

  it("keeps fulfillment values inside the source-agnostic enum", () => {
    const methods = new Set(listProducts().map((product) => product.fulfillment));
    expect([...methods]).toEqual(["own_stock"]);
  });

  it("filters by search text and category", () => {
    const storage = searchProducts({ category: "nvme-ssd", query: "nvme" });
    expect(storage.length).toBeGreaterThan(0);
    expect(storage.every((product) => product.category === "nvme-ssd")).toBe(true);
  });

  it("stores local product images for every listing", () => {
    for (const product of listProducts()) {
      expect(product.images.length).toBeGreaterThan(0);
      for (const image of product.images) {
        expect(image.startsWith("/products/")).toBe(true);
        expect(existsSync(path.join(process.cwd(), "public", image))).toBe(true);
      }
    }
  });
});

describe("checkout quoting", () => {
  it("uses catalog prices and ignores client-supplied prices", async () => {
    const quote = await quoteCheckout([{ sku: "SAMSUNG-990-PRO-1TB-NEW", quantity: 2, price: 1 }]);
    expect(quote.lines[0].unit_price).toBe(199.99);
    expect(quote.subtotal_cents).toBe(39998);
  });

  it("rejects unknown skus", async () => {
    await expect(quoteCheckout([{ sku: "NOPE", quantity: 1 }])).rejects.toThrow(/Unknown sku/);
  });
});

describe("fulfillment interface", () => {
  it("checks availability locally and does not expose a place-order method", async () => {
    const adapter = getFulfillmentAdapter("own_stock");
    expect("placeOrder" in adapter).toBe(false);
    const product = listProducts()[0] as Product;
    const availability = await adapter.checkAvailability(product, 1);
    expect(availability.available).toBe(true);
  });
});
