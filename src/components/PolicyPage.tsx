export function PolicyPage({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <article className="max-w-3xl space-y-5">
      <h1 className="font-serif text-4xl">{title}</h1>
      <div className="space-y-4 text-ink/85">{children}</div>
    </article>
  );
}
