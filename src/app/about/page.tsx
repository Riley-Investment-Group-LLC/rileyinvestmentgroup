import { business } from "@/lib/business";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "About",
  description: `${business.legalName} is an Indianapolis company that sells storage hardware direct.`,
  path: "/about",
});

export default function AboutPage() {
  return (
    <article className="max-w-3xl space-y-5">
      <h1 className="font-serif text-4xl">About RIG</h1>
      <p>
        {business.legalName} is an Indiana limited liability company based in {business.city}.
        The company sells storage hardware direct, including NVMe SSDs, portable SSDs, and memory cards.
      </p>
      <p>
        The public catalog lists own-stock items with brand, part number, specifications, and current price.
        What matters to a buyer is the listing, the price, and whether the item can be ordered.
      </p>
      <p>
        RIG also sells through the eBay store{" "}
        <a className="underline" href={business.ebayUrl} target="_blank" rel="noopener noreferrer">
          {business.ebayStore}
        </a>
        . This site is the direct storefront for the same own-stock catalog.
      </p>
      <p>
        For bulk or B2B requests, including GPUs, servers, or other hardware that is not in the current catalog, contact{" "}
        <a className="underline" href={`mailto:${business.email}`}>{business.email}</a> or {business.phone}.
      </p>
    </article>
  );
}
