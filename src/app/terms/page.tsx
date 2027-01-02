import { PolicyPage } from "@/components/PolicyPage";
import { business } from "@/lib/business";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Terms",
  description: "Terms for browsing the RIG catalog and buying through this site or eBay.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <PolicyPage title="Terms">
      <p>
        These terms cover use of this website and purchases from {business.legalName}. Product pages describe the items currently offered.
      </p>
      <p>
        Prices are shown in US dollars and match the corresponding eBay listing at the time the catalog was updated.
        While website checkout is not enabled, purchase is completed on eBay, and that listing’s terms apply to the sale.
      </p>
      <p>
        When website checkout is enabled, a checkout session is created only after the server confirms the current catalog price and availability.
        A website order is accepted for fulfillment only after payment clears and the order is reviewed.
      </p>
      <p>
        Product specifications can change. The listing on the product page, or the eBay listing if you buy there, describes the item offered at the time of purchase.
        Manufacturer warranty terms, if any, are those stated on the product page or listing.
      </p>
      <p>
        Questions can be sent to {business.email}.
      </p>
    </PolicyPage>
  );
}
