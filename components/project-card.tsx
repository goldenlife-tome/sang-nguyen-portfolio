import Link from "next/link";
import { ProjectFactoryVisual } from "@/components/project-factory-visual";
import type { ProjectVisual } from "@/lib/projects";

export function ProjectCard({
  project,
  summary,
  className = "",
}: {
  project: ProjectVisual;
  summary?: string;
  className?: string;
}) {
  return (
    <article className={`group relative flex flex-col ${className}`}>
      <div className="relative aspect-[16/10] overflow-hidden rounded-image border border-border/80 bg-surface">
        <ProjectFactoryVisual
          project={project}
          className="block h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
        />
      </div>
      <div className="mt-5 flex flex-col gap-2">
        <p className="text-sm font-medium text-primary">{project.category}</p>
        <h3 className="font-display text-2xl font-bold leading-tight tracking-tight text-balance">
          <Link
            href={`/projects/${project.slug}`}
            prefetch={false}
            className="after:absolute after:inset-0 after:content-[''] hover:text-primary"
          >
            {project.title}
          </Link>
        </h3>
        <p className="max-w-xl text-muted-foreground text-pretty">{summary ?? project.summary}</p>
        <span aria-hidden="true" className="mt-1 inline-flex items-center gap-2 text-[0.9375rem] font-semibold text-foreground group-hover:text-primary">
          View case study
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none">
            <path d="M3 8h10m0 0L8.5 3.5M13 8l-4.5 4.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
    </article>
  );
}
