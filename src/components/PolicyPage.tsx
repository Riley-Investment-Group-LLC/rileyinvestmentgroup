export function PolicyPage({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <article className="max-w-3xl space-y-5">
      <p className="rounded-md border border-copper/40 bg-copper/10 px-3 py-2 text-sm">
        Placeholder text for owner review. Replace this page with the approved policy before taking live orders.
      </p>
      <h1 className="font-serif text-4xl">{title}</h1>
      <div className="space-y-4 text-ink/85">{children}</div>
    </article>
  );
}
