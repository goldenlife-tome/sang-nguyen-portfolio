"use client";

import Link from "next/link";
import { useState } from "react";
import type { Capability } from "@/lib/pages";
import { CAPABILITY_LAYOUT } from "@/lib/capability-layout";

const CELL_CENTERS = [
  [50, 50], [150, 50], [250, 50],
  [50, 150], [150, 150], [250, 150],
  [50, 250], [150, 250], [250, 250],
] as const;

function Detail({ capability, tone }: { capability: Capability; tone: "dark" | "light" }) {
  const muted = tone === "dark" ? "text-dark-muted" : "text-muted-foreground";
  return (
    <>
      <p className={`text-sm font-medium ${tone === "dark" ? "text-accent" : "text-primary"}`}>
        {capability.kind === "foundation" ? "Core foundation" : "Connecting capability"}
      </p>
      <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-balance">{capability.title}</h3>
      <ul className={`mt-5 grid gap-x-6 gap-y-2 sm:grid-cols-2 ${muted}`}>
        {capability.skills.map((skill) => (
          <li key={skill} className="relative pl-4 text-[0.9375rem]">
            <span aria-hidden="true" className={`absolute left-0 top-[0.65em] size-1.5 rounded-full ${tone === "dark" ? "bg-accent" : "bg-primary"}`} />
            {skill}
          </li>
        ))}
      </ul>
      {capability.related.length > 0 && (
        <div className="mt-6">
          <p className={`text-sm font-medium ${muted}`}>Related work</p>
          <ul className="mt-2 flex flex-col gap-1">
            {capability.related.map((project) => (
              <li key={project.slug}>
                <Link
                  href={`/projects/${project.slug}`}
                  prefetch={false}
                  className={`inline-flex min-h-11 items-center font-semibold underline-offset-4 hover:underline ${tone === "dark" ? "text-dark-foreground" : "text-primary"}`}
                >
                  {project.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}

export function CapabilityMap({ capabilities }: { capabilities: Capability[] }) {
  const [activeId, setActiveId] = useState(capabilities[0].id);
  const byId = new Map(capabilities.map((capability) => [capability.id, capability]));
  const active = byId.get(activeId) ?? capabilities[0];
  const activeCell = CAPABILITY_LAYOUT.indexOf(active.id as (typeof CAPABILITY_LAYOUT)[number]);

  return (
    <div className="on-dark">
      <div className="hidden gap-10 lg:grid xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] xl:items-start">
        <div className="relative aspect-[16/9] w-full">
          <svg
            aria-hidden="true"
            viewBox="0 0 300 300"
            preserveAspectRatio="none"
            className="absolute inset-0 size-full"
          >
            {CELL_CENTERS.map(([x, y], cell) =>
              cell === 4 ? null : (
                <line
                  key={cell}
                  x1={150}
                  y1={150}
                  x2={x}
                  y2={y}
                  vectorEffect="non-scaling-stroke"
                  strokeWidth={cell === activeCell ? 2 : 1}
                  className={`transition-colors duration-300 ${cell === activeCell ? "stroke-accent" : "stroke-dark-border"}`}
                />
              ),
            )}
          </svg>
          <ul className="relative grid size-full grid-cols-3 grid-rows-3 gap-x-5 gap-y-5">
            {CAPABILITY_LAYOUT.map((id) => {
              if (id === "core") {
                return (
                  <li key={id} className="flex items-center justify-center">
                    <div className="flex size-full items-center justify-center rounded-full border border-accent/50 bg-dark px-4 text-center">
                      <span className="font-display text-base font-bold leading-tight text-dark-foreground">
                        Solution architecture
                      </span>
                    </div>
                  </li>
                );
              }
              const capability = byId.get(id);
              if (!capability) return <li key={id} />;
              const selected = capability.id === active.id;
              return (
                <li key={id} className="flex">
                  <button
                    type="button"
                    aria-pressed={selected}
                    aria-controls="capability-detail"
                    onClick={() => setActiveId(capability.id)}
                    className={`flex w-full flex-col justify-center rounded-xl border px-4 py-3 text-left transition-colors duration-200 ${
                      selected
                        ? "border-accent bg-dark-foreground text-dark"
                        : capability.kind === "foundation"
                          ? "border-dark-muted/60 bg-dark text-dark-foreground hover:border-accent"
                          : "border-dark-border bg-dark text-dark-foreground hover:border-accent"
                    }`}
                  >
                    <span className="font-display text-[0.9375rem] font-bold leading-snug">{capability.title}</span>
                    <span className={`mt-1 text-xs ${selected ? "text-muted-foreground" : "text-dark-muted"}`}>
                      {capability.kind === "foundation" ? "Core foundation" : "Capability"}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div
          id="capability-detail"
          role="region"
          aria-live="polite"
          aria-label="Selected capability details"
          className="rounded-image border border-dark-border bg-dark/60 p-8 text-dark-foreground"
        >
          <Detail capability={active} tone="dark" />
        </div>
      </div>

      <div className="flex flex-col lg:hidden">
        {capabilities.map((capability) => (
          <details
            key={capability.id}
            name="capability"
            className="group border-t border-dark-border last:border-b"
          >
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 font-display text-lg font-bold text-dark-foreground [&::-webkit-details-marker]:hidden">
              {capability.title}
              <span aria-hidden="true" className="text-accent transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <path d="M9 3v12M3 9h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </span>
            </summary>
            <div className="pb-6 text-dark-foreground">
              <Detail capability={capability} tone="dark" />
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
