import { PolicyPage } from "@/components/PolicyPage";
import { business } from "@/lib/business";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Shipping and returns",
  description: "Placeholder shipping and returns policy for RIG orders.",
  path: "/shipping-returns",
});

export default function ShippingReturnsPage() {
  return (
    <PolicyPage title="Shipping and returns">
      <p>
        Orders ship to addresses in the United States. Delivery timing depends on stock, the carrier, and whether a bank payment has cleared.
      </p>
      <p>
        Paid orders are reviewed by hand before fulfillment. If an item cannot be supplied, {business.shortName} will contact the buyer about a replacement or refund.
      </p>
      <p>
        Return requests should be sent to {business.email} with the order email and SKU. Final return windows, restocking rules, and who pays return shipping still need owner approval.
      </p>
    </PolicyPage>
  );
}
