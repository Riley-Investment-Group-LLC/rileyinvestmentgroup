import { NextResponse } from "next/server";
import { absoluteUrl } from "@/lib/business";
import { CheckoutError, quoteCheckout } from "@/lib/checkout";
import { getStripe, stripeConfigured, stripeTaxEnabled } from "@/lib/stripe";

export async function POST(request: Request) {
  if (!stripeConfigured()) {
    return NextResponse.json(
      { error: "Checkout is not configured yet. Add Stripe test keys to enable payment." },
      { status: 503 },
    );
  }

  try {
    const body = await request.json();
    const quote = await quoteCheckout(body?.lines);
    const stripe = getStripe();
    const origin = absoluteUrl();

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card", "us_bank_account"],
      billing_address_collection: "required",
      shipping_address_collection: { allowed_countries: ["US"] },
      phone_number_collection: { enabled: true },
      success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout/cancel`,
      automatic_tax: { enabled: stripeTaxEnabled() },
      line_items: quote.lines.map((line) => ({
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
        skus: quote.lines.map((line) => `${line.sku}x${line.quantity}`).join(","),
      },
      payment_intent_data: {
        metadata: {
          fulfillment: "manual_review",
        },
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    if (error instanceof CheckoutError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("Checkout session failed");
    return NextResponse.json({ error: "Unable to start checkout." }, { status: 500 });
  }
}
