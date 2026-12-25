import Image from "next/image";
import { ButtonLink } from "@/components/button-link";
import { ProjectCard } from "@/components/project-card";
import { CapabilityMap } from "@/components/capability-map";
import type { Capability, Metric, Role } from "@/lib/pages";
import { getAsset, getProject, isApproved, type ProjectVisual } from "@/lib/projects";
import type { Action } from "@/lib/content";

type Home = ReturnType<typeof import("@/lib/pages").getHome>;

export function Hero({ hero }: { hero: Home["hero"] }) {
  const art = getAsset("/images/branding/hero-connected-intelligence.webp");
  const [primary, ...others] = hero.actions;

  return (
    <section aria-labelledby="hero-heading" className="relative isolate overflow-hidden bg-background">
      <div className="container-page relative grid items-center gap-10 pt-12 pb-10 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-12 lg:py-20">
        <div className="hero-enter relative z-10 flex flex-col items-start gap-6 lg:col-span-6 xl:col-span-5">
          <p className="text-sm font-semibold text-primary">
            {hero.name} — {hero.title}
          </p>
          <h1 id="hero-heading" className="text-display text-[clamp(2.5rem,6vw,5rem)]">
            {hero.headline}
          </h1>
          <div className="flex flex-col gap-4 text-lead text-muted-foreground">
            {hero.copy.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            {primary && <ButtonLink href={primary.href}>{primary.label}</ButtonLink>}
            {others.map((action) => (
              <ButtonLink key={action.href} href={action.href} variant="secondary">
                {action.label}
              </ButtonLink>
            ))}
          </div>
        </div>

        <div className="relative lg:absolute lg:inset-y-0 lg:right-0 lg:left-[38%] lg:-z-10">
          <Image
            src={art.url}
            alt={art.alt}
            width={art.width}
            height={art.height}
            priority
            sizes="(min-width: 1024px) 62vw, 100vw"
            className="aspect-[16/10] w-full rounded-image object-cover object-right lg:aspect-auto lg:h-full lg:rounded-none"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 hidden w-1/3 bg-gradient-to-r from-background to-transparent lg:block"
          />
        </div>
      </div>
    </section>
  );
}

export function Impact({ impact }: { impact: Home["impact"] }) {
  return (
    <section aria-labelledby="impact-heading" className="section-y border-y border-border bg-surface">
      <div className="container-page grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id="impact-heading" className="text-h2">{impact.heading}</h2>
          <p className="mt-5 text-lead text-muted-foreground">{impact.intro}</p>
        </div>
        <div className="lg:col-span-7 lg:col-start-6">
          <ul className="divide-y divide-border border-y border-border">
            {impact.metrics.map((item: Metric) => (
              <li key={item.metric} className="grid gap-1 py-5 sm:grid-cols-[minmax(0,14rem)_1fr] sm:items-baseline sm:gap-8">
                <span className="font-display text-2xl font-extrabold tracking-tight text-primary sm:text-3xl">
                  {item.metric}
                </span>
                <span className="text-muted-foreground">{item.detail}</span>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-sm text-muted-foreground">{impact.disclaimer}</p>
        </div>
      </div>
    </section>
  );
}

export function Expertise({
  what,
  capabilities,
}: {
  what: Home["what"];
  capabilities: Capability[];
}) {
  const [primary, ...others] = what.actions;
  return (
    <section aria-labelledby="expertise-heading" className="on-dark section-y bg-dark text-dark-foreground">
      <div className="container-page">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 id="expertise-heading" className="text-h2">{what.heading}</h2>
          </div>
          <ul className="grid gap-6 sm:grid-cols-3 lg:col-span-12">
            {what.items.map((item) => (
              <li key={item.title} className="border-t border-dark-border pt-5">
                <h3 className="font-display text-xl font-bold tracking-tight">{item.title}</h3>
                <p className="mt-2 text-dark-muted">{item.description}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-16 lg:mt-20">
          <CapabilityMap capabilities={capabilities} />
        </div>

        <div className="mt-12 flex flex-col gap-3 sm:flex-row">
          {primary && <ButtonLink href={primary.href} variant="on-dark">{primary.label}</ButtonLink>}
          {others.map((action) => (
            <ButtonLink key={action.href} href={action.href} variant="on-dark-secondary">
              {action.label}
            </ButtonLink>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FeaturedWork({ work }: { work: Home["work"] }) {
  const items = work.items
    .map((item) => ({ item, project: getProject(item.slug) }))
    .filter((entry): entry is { item: Home["work"]["items"][number]; project: ProjectVisual } =>
      Boolean(entry.project) && isApproved(entry.item.slug),
    );
  const [primary, ...others] = work.actions;

  return (
    <section aria-labelledby="work-heading" className="section-y">
      <div className="container-page">
        <h2 id="work-heading" className="text-h2 max-w-3xl">{work.heading}</h2>

        <div className="mt-14 grid gap-x-8 gap-y-16 lg:grid-cols-12">
          {items.map(({ item, project }, index) => (
            <ProjectCard
              key={project.slug}
              project={project}
              summary={item.description}
              size={index === 0 ? "large" : "small"}
              className={
                index === 0
                  ? "reveal lg:col-span-8"
                  : index === 1
                    ? "reveal lg:col-span-4 lg:mt-32"
                    : "reveal lg:col-span-5 lg:col-start-2"
              }
            />
          ))}
        </div>

        <div className="mt-14 flex flex-col gap-3 sm:flex-row">
          {primary && <ButtonLink href={primary.href}>{primary.label}</ButtonLink>}
          {others.map((action: Action) => (
            <ButtonLink key={action.href} href={action.href} variant="secondary">
              {action.label}
            </ButtonLink>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Approach({ approach }: { approach: Home["approach"] }) {
  return (
    <section aria-labelledby="approach-heading" className="section-y border-y border-border bg-surface">
      <div className="container-page">
        <h2 id="approach-heading" className="text-h2 max-w-3xl">{approach.heading}</h2>
        <ol className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {approach.steps.map((step, index) => (
            <li key={step.title} className="border-t-2 border-primary pt-5">
              <span className="text-sm font-semibold text-muted-foreground">
                Step {index + 1}
              </span>
              <h3 className="mt-1 font-display text-2xl font-bold tracking-tight">{step.title}</h3>
              <p className="mt-3 text-muted-foreground">{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Career({ career, roles }: { career: Home["career"]; roles: Role[] }) {
  const [primary] = career.actions;
  const datesByRole = new Map(roles.map((role) => [role.role, role]));

  return (
    <section aria-labelledby="career-heading" className="section-y">
      <div className="container-page grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 id="career-heading" className="text-h2">{career.heading}</h2>
          <p className="mt-5 text-lead text-muted-foreground">{career.intro}</p>
          {primary && (
            <div className="mt-8">
              <ButtonLink href={primary.href} variant="secondary">{primary.label}</ButtonLink>
            </div>
          )}
        </div>
        <ol className="divide-y divide-border border-y border-border lg:col-span-6 lg:col-start-7">
          {career.roles.map((label) => {
            const match = datesByRole.get(label);
            return (
              <li key={label} className="flex flex-col gap-1 py-5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                <span className="font-display text-lg font-bold tracking-tight">{label}</span>
                {match && <span className="text-sm text-muted-foreground">{match.company} · {match.dates}</span>}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

export function ContactCta({ contact }: { contact: Home["contact"] }) {
  const [primary, ...others] = contact.actions;
  return (
    <section aria-labelledby="contact-heading" className="on-dark section-y bg-dark text-dark-foreground">
      <div className="container-page flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <h2 id="contact-heading" className="text-h2">{contact.heading}</h2>
          <p className="mt-5 text-lead text-dark-muted">{contact.intro}</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          {primary && <ButtonLink href={primary.href} variant="on-dark">{primary.label}</ButtonLink>}
          {others.map((action) => (
            <ButtonLink key={action.href} href={action.href} variant="on-dark-secondary">
              {action.label}
            </ButtonLink>
          ))}
        </div>
      </div>
    </section>
  );
}
