import Link from "next/link";
import { FOOTER_LINKS, SITE } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="container-page flex flex-col gap-10 py-12 md:flex-row md:justify-between">
        <div className="max-w-sm">
          <p className="font-display text-lg font-extrabold tracking-tight">
            {SITE.name} — {SITE.title}
          </p>
          <p className="mt-2 text-muted-foreground">{SITE.tagline}</p>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-6 gap-y-1 md:max-w-md md:justify-end">
            {FOOTER_LINKS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  prefetch={false}
                  className="inline-flex min-h-11 items-center text-[0.9375rem] font-medium text-foreground hover:text-primary"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      {SITE.privatePreview && (
        <div className="border-t border-border">
          <p className="container-page py-4 text-sm text-muted-foreground">
            Private preview. Content is pending owner approval and this site is not indexed by search engines.
          </p>
        </div>
      )}
    </footer>
  );
}
