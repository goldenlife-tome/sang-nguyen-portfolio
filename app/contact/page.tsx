import type { Metadata } from "next";
import { BriefBuilder } from "@/components/brief-builder";
import { PageHeader } from "@/components/page-header";
import { getContact } from "@/lib/pages";

export const metadata: Metadata = {
  title: "Contact",
  description: "Prepare a short project brief to share with Sang Nguyen.",
};

const AREAS = [
  "Enterprise applications",
  "Intelligent automation",
  "Custom backend engineering",
  "Cloud architecture",
  "Integration",
  "Data and analytics",
];

export default function ContactPage() {
  const contact = getContact();

  return (
    <>
      <PageHeader eyebrow="Contact" title={contact.heading}>
        <p>{contact.intro}</p>
      </PageHeader>
      <section className="section-y">
        <div className="container-page">
          <BriefBuilder areas={AREAS} note={contact.builderNote} />
          <p className="mt-8 max-w-2xl text-muted-foreground">
            Direct contact details will be added here once the owner confirms them.
          </p>
        </div>
      </section>
    </>
  );
}
