import type { Metadata } from "next";
import Image from "next/image";
import { ButtonLink } from "@/components/button-link";
import { PageHeader } from "@/components/page-header";
import { getAbout } from "@/lib/pages";

export const metadata: Metadata = {
  title: "About",
  description: "How Sang Nguyen approaches business problems, engineering and technology transformation.",
};

export default function AboutPage() {
  const about = getAbout();
  const [first, ...rest] = about.intro;

  return (
    <>
      <PageHeader eyebrow="About" title={about.heading}>
        <p>{first}</p>
      </PageHeader>

      <section className="section-y">
        <div className="container-page grid gap-14 lg:grid-cols-12">
          <div className="flex flex-col gap-5 text-lead text-muted-foreground lg:col-span-6">
            {rest.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <div className="mt-6 border-t border-border pt-6">
              <h2 className="font-display text-xl font-bold tracking-tight text-foreground">
                {about.philosophy.title}
              </h2>
              <p className="mt-3">{about.philosophy.text}</p>
            </div>
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <div className="overflow-hidden rounded-image bg-surface">
              <Image
                src="/images/profile/professional-portrait.webp"
                alt="Portrait of Sang Nguyen wearing glasses and a navy blazer over a light blue collared shirt"
                width={1254}
                height={1254}
                sizes="(min-width: 1024px) 40vw, 100vw"
                quality={75}
                decoding="async"
                className="h-auto w-full"
              />
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="help-heading" className="section-y border-y border-border bg-surface">
        <div className="container-page">
          <h2 id="help-heading" className="text-h2 max-w-3xl">{about.help.title}</h2>
          <ul className="mt-12 grid gap-x-10 gap-y-8 md:grid-cols-2">
            {about.help.items.map((item) => (
              <li key={item.title} className="border-t border-border pt-5">
                <h3 className="font-display text-xl font-bold tracking-tight">{item.title}</h3>
                {item.description && <p className="mt-2 text-muted-foreground">{item.description}</p>}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section-y">
        <div className="container-page grid gap-14 lg:grid-cols-2">
          <div>
            <h2 className="text-h2">{about.principles.title}</h2>
            <ul className="mt-8 flex flex-col gap-3 text-muted-foreground">
              {about.principles.items.map((item) => (
                <li key={item} className="relative pl-6">
                  <span aria-hidden="true" className="absolute left-0 top-[0.7em] size-1.5 rounded-full bg-primary" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-h2">{about.industries.title}</h2>
            <ul className="mt-8 flex flex-col gap-3 text-muted-foreground">
              {about.industries.items.map((item) => (
                <li key={item} className="relative pl-6">
                  <span aria-hidden="true" className="absolute left-0 top-[0.7em] size-1.5 rounded-full bg-primary" />
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              {about.actions.map((action, index) => (
                <ButtonLink key={action.href} href={action.href} variant={index === 0 ? "primary" : "secondary"}>
                  {action.label}
                </ButtonLink>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
