import Link from "next/link";

export default function NotFound() {
  return (
    <div className="space-y-4">
      <h1 className="font-serif text-4xl">Page not found</h1>
      <p>That listing or page is not in the current catalog.</p>
      <Link href="/products" className="underline">Browse products</Link>
    </div>
  );
}
