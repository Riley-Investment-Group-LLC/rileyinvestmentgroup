import Link from "next/link";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Order received",
  description: "Checkout completed. RIG will review the order before fulfillment.",
  path: "/checkout/success",
});

export default function CheckoutSuccessPage() {
  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="font-serif text-4xl">Thank you</h1>
      <p>
        Stripe has the payment details. Card payments usually confirm quickly. US bank payments can stay pending for several business days.
      </p>
      <p>
        RIG reviews every paid order by hand before fulfillment. You will hear from us if anything on the order needs attention.
      </p>
      <Link href="/products" className="inline-block underline">Return to the catalog</Link>
    </div>
  );
}
