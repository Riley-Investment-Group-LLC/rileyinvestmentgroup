import type { FulfillmentMethod, Product } from "./types";
import { FULFILLMENT_METHODS } from "./types";

export type Availability = {
  available: boolean;
  stock_status: Product["stock_status"];
  reason?: string;
};

/**
 * Fulfillment adapters stay local in v1.
 * Distributor APIs or SFTP feeds can implement this interface later.
 * Paid orders are never sent to a distributor automatically.
 */
export interface FulfillmentAdapter {
  readonly method: FulfillmentMethod;
  checkAvailability(product: Product, quantity: number): Promise<Availability>;
}

function localAvailability(product: Product, quantity: number): Availability {
  if (!Number.isInteger(quantity) || quantity < 1) {
    return { available: false, stock_status: product.stock_status, reason: "Quantity must be a positive integer." };
  }
  if (product.stock_status === "out_of_stock") {
    return { available: false, stock_status: product.stock_status, reason: "This item is out of stock." };
  }
  return { available: true, stock_status: product.stock_status };
}

class CatalogFulfillmentAdapter implements FulfillmentAdapter {
  constructor(readonly method: FulfillmentMethod) {}

  async checkAvailability(product: Product, quantity: number): Promise<Availability> {
    if (product.fulfillment !== this.method) {
      return {
        available: false,
        stock_status: product.stock_status,
        reason: "Fulfillment method does not match this product.",
      };
    }
    return localAvailability(product, quantity);
  }
}

const adapters: Record<FulfillmentMethod, FulfillmentAdapter> = {
  own_stock: new CatalogFulfillmentAdapter("own_stock"),
  dropship_tdsynnex: new CatalogFulfillmentAdapter("dropship_tdsynnex"),
  dropship_ingram: new CatalogFulfillmentAdapter("dropship_ingram"),
  private_label: new CatalogFulfillmentAdapter("private_label"),
};

export function isFulfillmentMethod(value: string): value is FulfillmentMethod {
  return (FULFILLMENT_METHODS as readonly string[]).includes(value);
}

export function getFulfillmentAdapter(method: FulfillmentMethod): FulfillmentAdapter {
  return adapters[method];
}

export async function checkProductAvailability(product: Product, quantity: number): Promise<Availability> {
  return getFulfillmentAdapter(product.fulfillment).checkAvailability(product, quantity);
}

/** Public storefront copy. Distributor names stay off the customer-facing pages. */
export function publicAvailabilityLabel(product: Product): string {
  switch (product.stock_status) {
    case "in_stock":
      return "In stock";
    case "low_stock":
      return "Low stock";
    case "preorder":
      return "Available to order";
    case "out_of_stock":
      return "Out of stock";
  }
}
