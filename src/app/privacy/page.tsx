import { PolicyPage } from "@/components/PolicyPage";
import { business } from "@/lib/business";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Privacy",
  description: "Placeholder privacy notice for the RIG storefront.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <PolicyPage title="Privacy">
      <p>
        {business.legalName} collects the information needed to answer messages, keep a newsletter list, and complete checkout.
        Payment card and bank details are handled by Stripe, not stored on this site.
      </p>
      <p>
        Contact form messages, newsletter emails, and order records are stored so the owner can respond and fulfill orders.
        This notice is a placeholder and must be reviewed before launch.
      </p>
      <p>
        Privacy questions can be sent to {business.email}.
      </p>
    </PolicyPage>
  );
}
