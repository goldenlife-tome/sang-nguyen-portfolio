export function PageHeader({
  eyebrow,
  title,
  children,
}: {
  eyebrow?: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="border-b border-border bg-surface">
      <div className="container-page hero-enter flex flex-col gap-5 pt-16 pb-12 lg:pt-24 lg:pb-16">
        {eyebrow && <p className="text-sm font-semibold text-primary">{eyebrow}</p>}
        <h1 className="text-display max-w-4xl text-[clamp(2.25rem,5vw,4.25rem)]">{title}</h1>
        {children && <div className="max-w-3xl text-lead text-muted-foreground">{children}</div>}
      </div>
    </header>
  );
}
