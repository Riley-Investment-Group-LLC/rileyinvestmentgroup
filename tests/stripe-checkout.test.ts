import { describe, expect, it } from "vitest";
import { quoteCheckout } from "../src/lib/checkout";
import { buildCheckoutSessionParams } from "../src/lib/stripe-checkout";

describe("Stripe Checkout session params", () => {
  it("omits payment_method_types so Dashboard settings control card and ACH", async () => {
    const quote = await quoteCheckout([{ sku: "SAMSUNG-990-PRO-1TB-NEW", quantity: 1 }]);
    const params = buildCheckoutSessionParams({
      quote,
      origin: "https://www.rileyinvestmentgroup.com",
      taxEnabled: false,
    });

    expect(params.payment_method_types).toBeUndefined();
    expect(params.mode).toBe("payment");
    expect(params.line_items?.[0]?.price_data?.unit_amount).toBe(19999);
  });
});
