import { CartView } from "@/components/CartView";
import { listProducts } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Cart",
  description: "Review selected RIG hardware before checkout.",
  path: "/cart",
});

export default function CartPage() {
  return (
    <div className="space-y-6">
      <h1 className="font-serif text-4xl">Cart</h1>
      <CartView products={listProducts()} />
    </div>
  );
}
