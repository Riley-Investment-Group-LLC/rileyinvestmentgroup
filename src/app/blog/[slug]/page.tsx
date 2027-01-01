import { notFound } from "next/navigation";
import { getArticle, listArticles } from "@/lib/articles";
import { pageMetadata } from "@/lib/seo";

export async function generateStaticParams() {
  const articles = await listArticles();
  return articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) return {};
  return pageMetadata({
    title: article.title,
    description: article.description,
    path: `/blog/${article.slug}`,
  });
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();

  return (
    <article className="mx-auto max-w-3xl">
      <p className="text-sm text-ink/60">{article.date}{article.sample ? " · Sample article" : ""}</p>
      <h1 className="mt-2 font-serif text-4xl">{article.title}</h1>
      <div className="prose prose-stone mt-8 max-w-none" dangerouslySetInnerHTML={{ __html: article.html }} />
    </article>
  );
}
