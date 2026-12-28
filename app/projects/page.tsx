import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { ProjectCard } from "@/components/project-card";
import { getFeaturedProjects, getReviewProjects } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Projects",
  description: "Selected enterprise application, automation, integration and data case studies by Sang Nguyen.",
};

export default function ProjectsPage() {
  const featured = getFeaturedProjects();
  const pendingCount = getReviewProjects().length;

  return (
    <>
      <PageHeader eyebrow="Projects" title="Selected work">
        <p>
          Case studies on enterprise systems, intelligent automation and connected platforms. Cover images are
          conceptual artwork, not product screenshots.
        </p>
      </PageHeader>
      <section className="section-y">
        <div className="container-page">
          <ul className="grid gap-x-8 gap-y-16 md:grid-cols-2">
            {featured.map((project, index) => (
              <li key={project.slug} className={index === 0 ? "md:col-span-2" : undefined}>
                <ProjectCard project={project} size={index === 0 ? "large" : "small"} priority={index === 0} />
              </li>
            ))}
          </ul>
          {pendingCount > 0 && (
            <p className="mt-16 max-w-2xl border-t border-border pt-6 text-muted-foreground">
              Further case studies are in review and are not published yet.
            </p>
          )}
        </div>
      </section>
    </>
  );
}
