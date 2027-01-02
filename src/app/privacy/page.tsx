import { PolicyPage } from "@/components/PolicyPage";
import { business } from "@/lib/business";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Privacy",
  description: "How Riley Investment Group LLC handles information collected on this storefront.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <PolicyPage title="Privacy">
      <p>
        {business.legalName} uses the information you send to answer questions, keep an article mailing list if you join it,
        and complete a website order when checkout on this site is enabled.
      </p>
      <p>
        If website checkout is enabled, payment card and bank details are handled by Stripe. This site does not store full card or bank numbers.
      </p>
      <p>
        Purchases made on eBay are handled on eBay. eBay’s privacy practices apply to information you provide there.
      </p>
      <p>
        Contact form messages and newsletter emails are kept so {business.shortName} can respond and manage the list.
        If those forms are temporarily unavailable, email {business.email} instead.
      </p>
      <p>
        Privacy questions can be sent to {business.email}.
      </p>
    </PolicyPage>
  );
}
