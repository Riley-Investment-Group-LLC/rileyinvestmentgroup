import Link from "next/link";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Checkout cancelled",
  description: "Checkout was cancelled. The cart was not charged.",
  path: "/checkout/cancel",
});

export default function CheckoutCancelPage() {
  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="font-serif text-4xl">Checkout cancelled</h1>
      <p>No payment was taken. You can return to the cart and try again.</p>
      <Link href="/cart" className="inline-block underline">Back to cart</Link>
    </div>
  );
}
