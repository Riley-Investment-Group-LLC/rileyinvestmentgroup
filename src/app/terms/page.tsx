import { PolicyPage } from "@/components/PolicyPage";
import { business } from "@/lib/business";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Terms",
  description: "Placeholder terms of sale for the RIG storefront.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <PolicyPage title="Terms">
      <p>
        These terms cover purchases from {business.legalName} on this website. Sample listings are not offers for sale.
      </p>
      <p>
        Prices are shown in US dollars. A checkout session is created only after the server confirms the current catalog price and availability.
        An order is accepted for fulfillment only after payment clears and the order is reviewed.
      </p>
      <p>
        Product specifications can change. The listing on the product page controls the item offered at the time of purchase.
        Final warranty, limitation of liability, and governing-law language still need owner review.
      </p>
    </PolicyPage>
  );
}
