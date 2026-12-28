import Link from "next/link";

type Variant = "primary" | "secondary" | "on-dark" | "on-dark-secondary";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-primary text-primary-foreground hover:bg-foreground",
  secondary: "border border-foreground/25 text-foreground hover:border-foreground hover:bg-foreground hover:text-background",
  "on-dark": "bg-accent text-dark hover:bg-dark-foreground",
  "on-dark-secondary": "border border-dark-foreground/40 text-dark-foreground hover:border-dark-foreground hover:bg-dark-foreground hover:text-dark",
};

export function ButtonLink({
  href,
  children,
  variant = "primary",
  className = "",
}: {
  href: string;
  children: React.ReactNode;
  variant?: Variant;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`group inline-flex min-h-12 items-center justify-center gap-2 rounded-control px-6 text-[0.9375rem] font-semibold transition-colors duration-200 ${VARIANTS[variant]} ${className}`}
    >
      {children}
      <svg
        aria-hidden="true"
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        className="transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
      >
        <path d="M3 8h10m0 0L8.5 3.5M13 8l-4.5 4.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Link>
  );
}
