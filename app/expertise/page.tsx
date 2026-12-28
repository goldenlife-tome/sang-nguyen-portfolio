import type { Metadata } from "next";
import { ButtonLink } from "@/components/button-link";
import { CapabilityMap } from "@/components/capability-map";
import { PageHeader } from "@/components/page-header";
import { getExpertise } from "@/lib/pages";

export const metadata: Metadata = {
  title: "Expertise",
  description: "Connected capabilities across cloud, AI, integration, Power Platform, backend, data and governance.",
};

export default function ExpertisePage() {
  const expertise = getExpertise();

  return (
    <>
      <PageHeader eyebrow="Expertise" title={expertise.heading}>
        <p>{expertise.intro}</p>
      </PageHeader>

      <section aria-labelledby="map-heading" className="on-dark section-y bg-dark text-dark-foreground">
        <div className="container-page">
          <h2 id="map-heading" className="sr-only">Connected capability map</h2>
          <CapabilityMap capabilities={expertise.capabilities} />
          <p className="mt-10 max-w-2xl text-dark-muted">{expertise.conceptNote}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            {expertise.actions.map((action, index) => (
              <ButtonLink key={action.href} href={action.href} variant={index === 0 ? "on-dark" : "on-dark-secondary"}>
                {action.label}
              </ButtonLink>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
