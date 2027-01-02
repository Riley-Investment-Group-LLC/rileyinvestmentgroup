import { PolicyPage } from "@/components/PolicyPage";
import { business } from "@/lib/business";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Shipping and returns",
  description: "Shipping and return information for RIG catalog purchases, including eBay listings.",
  path: "/shipping-returns",
});

export default function ShippingReturnsPage() {
  return (
    <PolicyPage title="Shipping and returns">
      <p>
        Items in the current catalog are also listed on eBay. If you buy through an eBay listing, shipping charges,
        delivery estimates, and return terms are the ones shown on that listing and in eBay’s checkout.
      </p>
      <p>
        When website checkout is enabled, orders ship to addresses in the United States. Delivery timing depends on stock,
        the carrier, and whether a bank payment has cleared. Paid website orders are reviewed by hand before fulfillment.
        If an item cannot be supplied, {business.shortName} will contact the buyer.
      </p>
      <p>
        For a website order, send return questions to {business.email} with the order email and SKU.
        Specific return windows and shipping charges for website checkout will be confirmed with the order.
        For an eBay purchase, use the return terms on that eBay listing.
      </p>
    </PolicyPage>
  );
}
