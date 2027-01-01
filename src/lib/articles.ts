import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";

export type Article = {
  slug: string;
  title: string;
  description: string;
  date: string;
  draft?: boolean;
  sample?: boolean;
  body: string;
  html: string;
};

const articlesDir = path.join(process.cwd(), "content/articles");

export async function listArticles(options?: { includeDrafts?: boolean }): Promise<Article[]> {
  const files = (await readdir(articlesDir)).filter((file) => file.endsWith(".md"));
  const articles = await Promise.all(files.map((file) => readArticleFile(file)));
  return articles
    .filter((article) => options?.includeDrafts || !article.draft)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export async function getArticle(slug: string): Promise<Article | undefined> {
  const articles = await listArticles({ includeDrafts: true });
  return articles.find((article) => article.slug === slug && !article.draft);
}

function formatArticleDate(value: unknown): string {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }
  return String(value || "");
}

async function readArticleFile(file: string): Promise<Article> {
  const raw = await readFile(path.join(articlesDir, file), "utf8");
  const parsed = matter(raw);
  const slug = String(parsed.data.slug || file.replace(/\.md$/, ""));
  const html = await marked.parse(parsed.content);
  return {
    slug,
    title: String(parsed.data.title || slug),
    description: String(parsed.data.description || ""),
    date: formatArticleDate(parsed.data.date),
    draft: Boolean(parsed.data.draft),
    sample: Boolean(parsed.data.sample),
    body: parsed.content,
    html,
  };
}
