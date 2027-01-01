import { NextResponse } from "next/server";
import { absoluteUrl } from "@/lib/business";
import { CheckoutError, quoteCheckout } from "@/lib/checkout";
import { getStripe, stripeConfigured, stripeTaxEnabled } from "@/lib/stripe";
import { buildCheckoutSessionParams } from "@/lib/stripe-checkout";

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
    const session = await stripe.checkout.sessions.create(
      buildCheckoutSessionParams({
        quote,
        origin: absoluteUrl(),
        taxEnabled: stripeTaxEnabled(),
      }),
    );

    return NextResponse.json({ url: session.url });
  } catch (error) {
    if (error instanceof CheckoutError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("Checkout session failed");
    return NextResponse.json({ error: "Unable to start checkout." }, { status: 500 });
  }
}
