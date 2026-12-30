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
  const scene = PROJECT_SCENES[project.slug] ?? {
    kind: "integration" as const,
    accent: "#54dfff",
    secondary: "#71ebc1",
    label: "CONNECTED SYSTEMS",
    nodes: ["SOURCE", "MIDDLEWARE", "WORKFLOW"] as const,
    outcome: "CONNECTED ENTERPRISE",
  };
  const sceneLabel = scene.label;

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    if (!("IntersectionObserver" in window)) {
      setNearViewport(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => setNearViewport(entry.isIntersecting),
      {rootMargin: "48px"},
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
        <div className="absolute bottom-3 left-3 right-3 z-20 sm:bottom-5 sm:left-5 sm:right-5">
          <div className="mb-2 flex justify-end">
            <div className="rounded-md border border-white/15 bg-slate-950/85 px-2.5 py-1.5 backdrop-blur-md sm:px-3">
              <p className="font-mono text-[7px] tracking-[0.16em] text-slate-300/75 sm:text-[8px]">REPORTED OUTCOME</p>
              <p className="mt-0.5 text-[10px] font-semibold tracking-wide text-cyan-100 sm:text-xs">{scene.outcome}</p>
            </div>
          </div>
          <ol className="grid grid-cols-3 gap-1.5 sm:gap-2">
            {scene.nodes.map((node, index) => (
              <li
                key={node}
                className="min-w-0 border-l-2 bg-slate-950/85 px-2 py-1.5 backdrop-blur-md sm:px-3 sm:py-2"
                style={{ borderLeftColor: index === 1 ? scene.secondary : scene.accent }}
              >
                <p className="truncate font-mono text-[7px] tracking-[0.1em] text-slate-300/70 sm:text-[8px]">
                  NODE {String(index + 1).padStart(2, "0")}
                </p>
                <p className="mt-0.5 truncate text-[9px] font-semibold text-slate-100 sm:text-[11px]">{node}</p>
              </li>
            ))}
          </ol>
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
