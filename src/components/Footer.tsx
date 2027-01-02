import Link from "next/link";
import { business } from "@/lib/business";
import { NewsletterForm } from "./NewsletterForm";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-mist bg-ink text-paper">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-3">
        <div>
          <p className="font-serif text-2xl">{business.shortName}</p>
          <p className="mt-3 max-w-sm text-sm text-paper/80">{business.description}</p>
          <p className="mt-4 text-sm">
            {business.city}, {business.region}
            <br />
            <a href={`mailto:${business.email}`}>{business.email}</a>
            <br />
            <a href={business.phoneHref}>{business.phone}</a>
          </p>
        </div>
        <div className="text-sm">
          <p className="font-semibold">Shop and policies</p>
          <ul className="mt-3 space-y-2 text-paper/80">
            <li><Link href="/products">Catalog</Link></li>
            <li><Link href="/shipping-returns">Shipping and returns</Link></li>
            <li><Link href="/privacy">Privacy</Link></li>
            <li><Link href="/terms">Terms</Link></li>
            <li><a href="/feed.xml">RSS feed</a></li>
          </ul>
        </div>
        <div>
          <p className="font-semibold">Articles by email</p>
          <p className="mt-2 text-sm text-paper/80">
            Leave an address for new hardware notes. If signup is unavailable, email {business.email}.
          </p>
          <div className="mt-4">
            <NewsletterForm tone="dark" />
          </div>
        </div>
      </div>
    </footer>
  );
}
