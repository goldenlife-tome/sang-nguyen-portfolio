import type { Metadata } from "next";
import { ButtonLink } from "@/components/button-link";
import { PageHeader } from "@/components/page-header";
import { getExperience } from "@/lib/pages";

export const metadata: Metadata = {
  title: "Experience",
  description: "Career journey and roles of Sang Nguyen across enterprise technology and business transformation.",
};

export default function ExperiencePage() {
  const { heading, roles } = getExperience();

  return (
    <>
      <PageHeader eyebrow="Experience" title={heading} />
      <section className="section-y">
        <div className="container-page">
          <ol className="divide-y divide-border border-y border-border">
            {roles.map((role) => (
              <li key={`${role.role}-${role.dates}`} className="grid gap-4 py-10 lg:grid-cols-12 lg:gap-10">
                <div className="lg:col-span-4">
                  <h2 className="font-display text-2xl font-bold tracking-tight">{role.role}</h2>
                  <p className="mt-1 font-medium text-primary">{role.company}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{role.dates}</p>
                </div>
                <div className="flex flex-col gap-4 text-muted-foreground lg:col-span-7 lg:col-start-6">
                  {role.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-12 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/projects">View selected work</ButtonLink>
            <ButtonLink href="/contact" variant="secondary">Get in touch</ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
