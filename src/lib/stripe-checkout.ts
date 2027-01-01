import type Stripe from "stripe";
import type { CheckoutQuote } from "./checkout";

/**
 * Checkout uses Stripe dynamic payment methods.
 * Omitting payment_method_types lets the Dashboard decide what to offer.
 * Requesting us_bank_account fails if ACH is not enabled on the account.
 */
export function buildCheckoutSessionParams(input: {
  quote: CheckoutQuote;
  origin: string;
  taxEnabled: boolean;
}): Stripe.Checkout.SessionCreateParams {
  return {
    mode: "payment",
    billing_address_collection: "required",
    shipping_address_collection: { allowed_countries: ["US"] },
    phone_number_collection: { enabled: true },
    success_url: `${input.origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${input.origin}/checkout/cancel`,
    automatic_tax: { enabled: input.taxEnabled },
    line_items: input.quote.lines.map((line) => ({
      quantity: line.quantity,
      price_data: {
        currency: "usd",
        unit_amount: line.unit_amount,
        tax_behavior: "exclusive",
        product_data: {
          name: line.title,
          metadata: { sku: line.sku },
        },
      },
    })),
    metadata: {
      fulfillment: "manual_review",
      skus: input.quote.lines.map((line) => `${line.sku}x${line.quantity}`).join(","),
    },
    payment_intent_data: {
      metadata: {
        fulfillment: "manual_review",
      },
    },
  };
}
