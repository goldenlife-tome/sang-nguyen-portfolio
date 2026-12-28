"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { PROJECT_SCENES } from "./project-factory-config";

interface ProjectIdentity {
  slug: string;
  title: string;
  category: string;
}

const DeferredProjectScene = dynamic(
  () => import("./project-factory-scene").then((module) => module.ProjectFactoryScene),
  { ssr: false },
);

export function ProjectFactoryVisual({
  project,
  className = "",
}: {
  project: ProjectIdentity;
  className?: string;
}) {
  const container = useRef<HTMLDivElement>(null);
  const [nearViewport, setNearViewport] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const sceneLabel = PROJECT_SCENES[project.slug]?.label ?? "CONNECTED SYSTEMS";

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    if (!("IntersectionObserver" in window)) {
      setNearViewport(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => setNearViewport(entry.isIntersecting),
      {rootMargin: "96px"},
    );
    observer.observe(element);
    const onVisibility = () => setPageVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div
      ref={container}
      role="img"
      aria-label={`${project.title}: conceptual 3D ${sceneLabel.toLowerCase()} factory scene`}
      className={`relative isolate aspect-[16/10] overflow-hidden bg-[#071320] ${className}`}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_55%_45%,rgba(38,113,151,0.22),transparent_65%)]" />
        <div className="absolute left-5 top-4 font-mono text-[9px] tracking-[0.2em] text-cyan-100/80 sm:left-7 sm:top-6 sm:text-[10px]">
          PROCEDURAL 3D / {sceneLabel}
        </div>
        <div className="absolute right-5 top-4 rounded-full border border-white/15 bg-slate-950/45 px-3 py-1 font-mono text-[8px] tracking-[0.16em] text-slate-200/80 sm:right-7 sm:top-6">
          DIGITAL OPERATIONS
        </div>
      </div>
      {nearViewport && pageVisible && (
        <div aria-hidden="true" className="absolute inset-0">
          <DeferredProjectScene project={project} />
        </div>
      )}
    </div>
  );
}
