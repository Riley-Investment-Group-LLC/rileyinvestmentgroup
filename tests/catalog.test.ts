import { describe, expect, it } from "vitest";
import { assertNoCostFields, listProducts, loadCatalog, searchProducts } from "../src/lib/catalog";
import { quoteCheckout } from "../src/lib/checkout";
import { getFulfillmentAdapter } from "../src/lib/fulfillment";

describe("catalog", () => {
  it("loads sample products without cost fields", () => {
    const catalog = loadCatalog();
    expect(catalog.products.length).toBeGreaterThan(3);
    expect(catalog.products.every((product) => product.sample)).toBe(true);
    assertNoCostFields(catalog);
    expect(JSON.stringify(catalog)).not.toMatch(/"cost"|distributor_cost|margin/);
  });

  it("keeps fulfillment values inside the source-agnostic enum", () => {
    const methods = new Set(listProducts().map((product) => product.fulfillment));
    expect(methods.has("private_label")).toBe(true);
    expect(methods.has("own_stock")).toBe(true);
    expect(methods.has("dropship_tdsynnex")).toBe(true);
    expect(methods.has("dropship_ingram")).toBe(true);
  });

  it("filters by search text and category", () => {
    const storage = searchProducts({ category: "storage", query: "nvme" });
    expect(storage.length).toBeGreaterThan(0);
    expect(storage.every((product) => product.category === "storage")).toBe(true);
  });
});

describe("checkout quoting", () => {
  it("uses catalog prices and ignores nothing the client cannot set", async () => {
    const quote = await quoteCheckout([{ sku: "SAMPLE-RIG-NVME-1TB", quantity: 2, price: 1 }]);
    expect(quote.lines[0].unit_price).toBe(79);
    expect(quote.subtotal_cents).toBe(15800);
  });

  it("rejects unknown skus and out-of-stock items", async () => {
    await expect(quoteCheckout([{ sku: "NOPE", quantity: 1 }])).rejects.toThrow(/Unknown sku/);
    await expect(quoteCheckout([{ sku: "SAMPLE-RIG-NVME-2TB", quantity: 1 }])).rejects.toThrow(/out of stock/i);
  });
});

describe("fulfillment interface", () => {
  it("checks availability locally and does not expose a place-order method", async () => {
    const adapter = getFulfillmentAdapter("dropship_ingram");
    expect("placeOrder" in adapter).toBe(false);
    const product = listProducts().find((item) => item.fulfillment === "dropship_ingram");
    expect(product).toBeTruthy();
    const availability = await adapter.checkAvailability(product!, 1);
    expect(availability.available).toBe(true);
  });
});
