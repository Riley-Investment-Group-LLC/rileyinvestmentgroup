import Link from "next/link";
import { NewsletterForm } from "@/components/NewsletterForm";
import { listArticles } from "@/lib/articles";
import { business } from "@/lib/business";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Articles",
  description: "Hardware notes from RIG on storage and buying computer equipment.",
  path: "/blog",
});

export default async function BlogPage() {
  const articles = await listArticles();
  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-4xl">Articles</h1>
        <p className="mt-3 max-w-2xl text-ink/80">
          Short notes for buyers comparing storage hardware.
        </p>
      </div>
      <ul className="space-y-4">
        {articles.map((article) => (
          <li key={article.slug} className="rounded-2xl border border-mist bg-white p-5">
            <p className="text-sm text-ink/60">{article.date}</p>
            <h2 className="mt-1 font-serif text-2xl">
              <Link href={`/blog/${article.slug}`} className="hover:text-pine">{article.title}</Link>
            </h2>
            <p className="mt-2 text-ink/80">{article.description}</p>
          </li>
        ))}
      </ul>
      <section className="rounded-2xl border border-mist bg-white p-5">
        <h2 className="font-serif text-2xl">Get new articles</h2>
        <p className="mt-2 text-sm text-ink/70">
          Signups are stored on this site when a database is configured. If signup is unavailable, email {business.email}.
        </p>
        <div className="mt-4 max-w-md">
          <NewsletterForm />
        </div>
      </section>
    </div>
  );
}
