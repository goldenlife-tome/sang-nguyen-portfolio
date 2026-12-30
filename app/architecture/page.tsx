import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { getArchitecture } from "@/lib/pages";
import { getAsset, getFeaturedProjects } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Architecture Lab",
  description: "Conceptual architecture diagrams for selected enterprise case studies.",
};

export default function ArchitecturePage() {
  const architecture = getArchitecture();
  const projects = getFeaturedProjects();

  return (
    <>
      <PageHeader eyebrow="Architecture Lab" title="Conceptual architecture">
        <p>{architecture.intro}</p>
      </PageHeader>
      <section className="section-y">
        <div className="container-page">
          <ul className="grid gap-x-8 gap-y-14 md:grid-cols-2">
            {projects.map((project, index) => {
              const diagram = getAsset(project.architectureImage);
              return (
                <li key={project.slug}>
                  <figure>
                    <Image
                      src={diagram.url}
                      alt={project.architectureAlt}
                      width={diagram.width}
                      height={diagram.height}
                      priority={index === 0}
                      sizes="(min-width: 768px) 45vw, 100vw"
                      quality={75}
                      decoding="async"
                      className="h-auto w-full rounded-image border border-border"
                    />
                    <figcaption className="mt-3 flex flex-col gap-1">
                      <Link
                        href={`/projects/${project.slug}`}
                        className="font-display text-lg font-bold tracking-tight hover:text-primary"
                      >
                        {project.title}
                      </Link>
                      <span className="text-sm text-muted-foreground">{project.architectureDisclosure}</span>
                    </figcaption>
                  </figure>
                </li>
              );
            })}
          </ul>
          <p className="mt-14 max-w-3xl border-t border-border pt-6 text-muted-foreground">
            {architecture.disclosure}
          </p>
        </div>
      </section>
    </>
  );
}
