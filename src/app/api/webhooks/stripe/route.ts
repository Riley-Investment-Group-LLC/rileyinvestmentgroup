import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getProductBySku } from "@/lib/catalog";
import { formatUsd, fromCents } from "@/lib/money";
import { notifyOwner } from "@/lib/notify";
import { getStripe } from "@/lib/stripe";
import { getOrderBySession, upsertOrder } from "@/lib/store";
import type { FulfillmentMethod, OrderRecord, OrderStatus } from "@/lib/types";
import { newId } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = request.headers.get("stripe-signature");
  if (!secret || !signature) {
    return NextResponse.json({ error: "Webhook is not configured." }, { status: 400 });
  }

  const payload = await request.text();
  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(payload, signature, secret);
  } catch {
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  if (
    event.type === "checkout.session.completed" ||
    event.type === "checkout.session.async_payment_succeeded" ||
    event.type === "checkout.session.async_payment_failed"
  ) {
    const session = event.data.object as Stripe.Checkout.Session;
    await recordCheckoutSession(session, event.type);
  }

  return NextResponse.json({ received: true });
}

async function recordCheckoutSession(session: Stripe.Checkout.Session, eventType: string) {
  const stripe = getStripe();
  const full = await stripe.checkout.sessions.retrieve(session.id, {
    expand: ["line_items.data.price.product", "payment_intent.payment_method"],
  });

  const status = statusFromSession(full, eventType);
  const existing = await getOrderBySession(full.id);
  const now = new Date().toISOString();
  const lines = (full.line_items?.data ?? []).map((item) => {
    const stripeProduct = item.price?.product;
    const sku =
      stripeProduct && typeof stripeProduct !== "string"
        ? String((stripeProduct as Stripe.Product).metadata?.sku || "")
        : "";
    const product = sku ? getProductBySku(sku) : undefined;
    return {
      sku: product?.sku || sku || item.description || "unknown",
      title: product?.title || item.description || "Item",
      quantity: item.quantity || 1,
      unit_price: product?.price ?? fromCents(item.price?.unit_amount || 0),
      fulfillment: (product?.fulfillment || "own_stock") as FulfillmentMethod,
    };
  });

  const paymentMethod = paymentMethodFromSession(full);

  const order: OrderRecord = {
    id: existing?.id || newId("ord"),
    stripe_session_id: full.id,
    status,
    fulfillment_flag: "manual_review",
    payment_method: paymentMethod,
    customer_email: full.customer_details?.email || full.customer_email || null,
    amount_total: full.amount_total,
    currency: full.currency || "usd",
    lines,
    created_at: existing?.created_at || now,
    updated_at: now,
  };

  await upsertOrder(order);

  if (status === "paid" && existing?.status !== "paid") {
    const summary = order.lines
      .map((line) => `${line.quantity} × ${line.title} (${line.sku})`)
      .join("\n");
    await notifyOwner({
      subject: `RIG paid order ${order.id} — manual fulfillment`,
      text: [
        "A payment cleared. Do not place a distributor purchase order automatically.",
        "Review stock, fit, and shipping, then fulfill by hand.",
        "",
        `Order: ${order.id}`,
        `Stripe session: ${order.stripe_session_id}`,
        `Customer: ${order.customer_email || "unknown"}`,
        `Total: ${order.amount_total != null ? formatUsd(fromCents(order.amount_total)) : "unknown"}`,
        "",
        summary,
      ].join("\n"),
    });
  }
}

function paymentMethodFromSession(session: Stripe.Checkout.Session): string | null {
  const paymentIntent = session.payment_intent;
  if (paymentIntent && typeof paymentIntent !== "string") {
    const method = paymentIntent.payment_method;
    if (method && typeof method !== "string") return method.type;
    return paymentIntent.payment_method_types?.[0] ?? null;
  }
  return null;
}

function statusFromSession(session: Stripe.Checkout.Session, eventType: string): OrderStatus {
  if (eventType === "checkout.session.async_payment_failed") return "payment_failed";
  if (session.payment_status === "paid" || eventType === "checkout.session.async_payment_succeeded") {
    return "paid";
  }
  return "pending_payment";
}

