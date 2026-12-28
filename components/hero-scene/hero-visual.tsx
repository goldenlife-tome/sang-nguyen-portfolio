"use client";

import dynamic from "next/dynamic";
import { SceneViewport } from "@/components/scene3d/scene-viewport";
import { HERO_COMPLETE_AT } from "./hero-config";

const HeroScene = dynamic(() => import("./hero-scene"), { ssr: false });

const DIGITAL_FACTORY_AREAS = [
  { title: "Solution Architecture", detail: "Operations control tower", color: "#5578ff" },
  { title: "Power Platform", detail: "Workflow assembly cell", color: "#35bdb2" },
  { title: "C# / .NET + APIs", detail: "Application engineering cell", color: "#7394ff" },
  { title: "Azure Cloud", detail: "Cloud operations", color: "#55b8ee" },
  { title: "Data + Analytics", detail: "Quality · performance insights", color: "#f0b857" },
  { title: "Microsoft 365", detail: "People · collaboration", color: "#a99aef" },
  { title: "AI + Automation", detail: "Intelligent inspection", color: "#c19cff" },
];

/** Code-generated 3D glass architecture, with no raster-art fallback. */
export function HeroVisual() {
  return (
    <div className="relative w-full lg:h-full">
      <SceneViewport
        Scene={HeroScene}
        completeAt={HERO_COMPLETE_AT}
        className="aspect-[16/10] w-full rounded-image lg:aspect-auto lg:h-full lg:rounded-none"
        fallback={<div aria-hidden="true" className="h-full w-full bg-background" />}
      />
      <aside
        aria-label="Conceptual digital factory domains"
        className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:absolute lg:right-4 lg:top-1/2 lg:mt-0 lg:w-56 lg:-translate-y-1/2 lg:grid-cols-1 lg:gap-1.5"
      >
        <p className="col-span-full border-b border-white/15 pb-1 text-[10px] font-semibold tracking-[0.14em] text-dark-muted">
          CONCEPTUAL DIGITAL FACTORY
        </p>
        <ul className="col-span-full grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-1 lg:gap-1.5">
          {DIGITAL_FACTORY_AREAS.map((area) => (
            <li
              key={area.title}
              className="min-w-0 border border-border/80 border-l-[3px] bg-surface/95 px-2.5 py-2 text-foreground shadow-sm backdrop-blur"
              style={{ borderLeftColor: area.color }}
            >
              <p className="text-sm font-semibold leading-tight">{area.title}</p>
              <p className="mt-0.5 text-xs leading-snug text-muted-foreground">{area.detail}</p>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
