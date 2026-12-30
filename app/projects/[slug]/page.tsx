import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/button-link";
import { Markdown } from "@/components/markdown";
import { ProjectFactoryVisual } from "@/components/project-factory-visual";
import { getCaseStudy } from "@/lib/case-study";
import { getAsset, getFeaturedProjects, getProject, isApproved } from "@/lib/projects";

type Params = { slug: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return getFeaturedProjects().map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project || !isApproved(slug)) return {};
  return { title: project.title, description: project.summary };
}

export default async function CaseStudyPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project || !isApproved(slug)) notFound();

  const study = getCaseStudy(slug);
  const architecture = getAsset(project.architectureImage);
  const featured = getFeaturedProjects();
  const index = featured.findIndex((item) => item.slug === slug);
  const next = featured[(index + 1) % featured.length];

  return (
    <article>
      <header className="border-b border-border bg-surface">
        <div className="container-page hero-enter flex flex-col gap-5 pt-12 pb-12 lg:pt-20">
          <Link href="/projects" className="inline-flex min-h-11 items-center text-sm font-semibold text-primary hover:underline">
            Back to projects
          </Link>
          <p className="text-sm font-semibold text-primary">{project.category}</p>
          <h1 className="text-display max-w-4xl text-[clamp(2.25rem,5vw,4.25rem)]">{study.title}</h1>
          {study.tagline && <p className="max-w-3xl text-lead text-muted-foreground">{study.tagline}</p>}
          <dl className="mt-2 grid gap-6 border-t border-border pt-6 sm:grid-cols-2">
            <div>
              <dt className="text-sm font-semibold">Technologies</dt>
              <dd className="mt-1 text-muted-foreground">{project.technologies.join(", ")}</dd>
            </div>
            <div>
              <dt className="text-sm font-semibold">Reported outcome</dt>
              <dd className="mt-1 text-muted-foreground">{project.reportedOutcome}</dd>
            </div>
          </dl>
        </div>
      </header>

      <div className="container-page section-y flex flex-col gap-16">
        <figure>
          <div className="relative aspect-[16/10] overflow-hidden rounded-image border border-border">
            <ProjectFactoryVisual project={project} className="block h-full w-full" />
          </div>
          <figcaption className="mt-3 text-sm text-muted-foreground">{project.imageDisclosure}</figcaption>
        </figure>

        <div className="grid gap-12 lg:grid-cols-12">
          {study.summary && (
            <section aria-labelledby="summary-heading" className="lg:col-span-4">
              <h2 id="summary-heading" className="font-display text-2xl font-bold tracking-tight">Project summary</h2>
              <Markdown source={study.summary} className="mt-4" />
            </section>
          )}
          <div className="flex flex-col gap-12 lg:col-span-7 lg:col-start-6">
            {study.sections.map((section) => (
              <section key={section.id} aria-labelledby={`${section.id}-heading`}>
                <h2 id={`${section.id}-heading`} className="font-display text-2xl font-bold tracking-tight">
                  {section.title}
                </h2>
                <Markdown source={section.body} className="mt-4" />
              </section>
            ))}
          </div>
        </div>

        <figure>
          <h2 className="mb-5 font-display text-2xl font-bold tracking-tight">Architecture overview</h2>
          <Image
            src={architecture.url}
            alt={project.architectureAlt}
            width={architecture.width}
            height={architecture.height}
            loading="lazy"
            sizes="(min-width: 1440px) 1280px, 100vw"
            quality={75}
            decoding="async"
            className="h-auto w-full rounded-image border border-border"
          />
          <figcaption className="mt-3 text-sm text-muted-foreground">{project.architectureDisclosure}</figcaption>
        </figure>

        <nav aria-label="Case study navigation" className="flex flex-col gap-3 border-t border-border pt-10 sm:flex-row">
          <ButtonLink href={`/projects/${next.slug}`}>Next: {next.title}</ButtonLink>
          <ButtonLink href="/contact" variant="secondary">Discuss a similar project</ButtonLink>
        </nav>
      </div>
    </article>
  );
}
