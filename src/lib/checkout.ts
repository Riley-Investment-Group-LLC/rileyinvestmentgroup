import { getProductBySku } from "./catalog";
import { checkProductAvailability } from "./fulfillment";
import { toCents } from "./money";
import type { CartLine, FulfillmentMethod, Product } from "./types";

export type QuotedLine = {
  sku: string;
  slug: string;
  title: string;
  quantity: number;
  unit_price: number;
  unit_amount: number;
  fulfillment: FulfillmentMethod;
  product: Product;
};

export type CheckoutQuote = {
  lines: QuotedLine[];
  subtotal_cents: number;
};

export class CheckoutError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

function normalizeLines(input: unknown): CartLine[] {
  if (!Array.isArray(input) || input.length === 0) {
    throw new CheckoutError("Cart is empty.");
  }
  if (input.length > 25) {
    throw new CheckoutError("Cart has too many lines.");
  }

  const merged = new Map<string, number>();
  for (const raw of input) {
    if (!raw || typeof raw !== "object") {
      throw new CheckoutError("Each cart line must include a sku and quantity.");
    }
    const sku = "sku" in raw ? String((raw as { sku: unknown }).sku ?? "").trim() : "";
    const quantity = "quantity" in raw ? Number((raw as { quantity: unknown }).quantity) : NaN;
    if (!sku) throw new CheckoutError("Each cart line needs a sku.");
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      throw new CheckoutError(`Quantity for ${sku} must be a whole number from 1 to 20.`);
    }
    merged.set(sku, (merged.get(sku) ?? 0) + quantity);
  }

  return [...merged.entries()].map(([sku, quantity]) => ({ sku, quantity }));
}

/**
 * Prices and availability always come from the server catalog.
 * Client-supplied prices are ignored.
 */
export async function quoteCheckout(input: unknown): Promise<CheckoutQuote> {
  const lines = normalizeLines(input);
  const quoted: QuotedLine[] = [];

  for (const line of lines) {
    const product = getProductBySku(line.sku);
    if (!product) {
      throw new CheckoutError(`Unknown sku: ${line.sku}`);
    }
    const availability = await checkProductAvailability(product, line.quantity);
    if (!availability.available) {
      throw new CheckoutError(availability.reason || `${product.title} is not available.`);
    }
    quoted.push({
      sku: product.sku,
      slug: product.slug,
      title: product.title,
      quantity: line.quantity,
      unit_price: product.price,
      unit_amount: toCents(product.price),
      fulfillment: product.fulfillment,
      product,
    });
  }

  return {
    lines: quoted,
    subtotal_cents: quoted.reduce((sum, line) => sum + line.unit_amount * line.quantity, 0),
  };
}
