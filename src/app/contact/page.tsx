import { ContactForm } from "@/components/ContactForm";
import { business } from "@/lib/business";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Contact",
  description: `Contact ${business.legalName} about a product or order.`,
  path: "/contact",
});

export default function ContactPage() {
  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <div>
        <h1 className="font-serif text-4xl">Contact</h1>
        <p className="mt-4 text-ink/80">
          Send a message about a listing, an order, or a bulk or B2B request.
          If the form is temporarily unavailable, email or call using the details below.
        </p>
        <p className="mt-6 text-sm">
          {business.legalName}
          <br />
          {business.city}, {business.region}
          <br />
          <a className="underline" href={`mailto:${business.email}`}>{business.email}</a>
          <br />
          <a className="underline" href={business.phoneHref}>{business.phone}</a>
        </p>
      </div>
      <ContactForm />
    </div>
  );
}
