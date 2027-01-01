import { business } from "@/lib/business";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "About",
  description: `${business.legalName} is an Indianapolis company that sells computer hardware direct.`,
  path: "/about",
});

export default function AboutPage() {
  return (
    <article className="max-w-3xl space-y-5">
      <h1 className="font-serif text-4xl">About RIG</h1>
      <p>
        {business.legalName} is an Indiana limited liability company based in {business.city}.
        The company sells computer hardware direct to buyers who want a clear catalog, published specifications, and a US checkout.
      </p>
      <p>
        The catalog can include stocked inventory, RIG-branded products, and items fulfilled after an order is placed.
        The public site does not depend on any one supplier. What matters to a buyer is the listing, the price, and whether the item can be ordered.
      </p>
      <p>
        RIG also sells through the eBay store <a className="underline" href={business.ebayUrl}>{business.ebayStore}</a>.
        This site is the direct storefront.
      </p>
      <p>
        Questions about a listing or an order can go to{" "}
        <a className="underline" href={`mailto:${business.email}`}>{business.email}</a> or {business.phone}.
      </p>
    </article>
  );
}
