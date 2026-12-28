"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { SceneViewport } from "@/components/scene3d/scene-viewport";
import { HERO_COMPLETE_AT } from "./hero-config";

const HeroScene = dynamic(() => import("./hero-scene"), { ssr: false });

interface HeroVisualProps {
  src: string;
  alt: string;
  width: number;
  height: number;
}

/** Hero artwork. The approved static image is the fallback; the 3D scene fades in over it. */
export function HeroVisual({ src, alt, width, height }: HeroVisualProps) {
  return (
    <SceneViewport
      Scene={HeroScene}
      completeAt={HERO_COMPLETE_AT}
      className="aspect-[16/10] w-full rounded-image lg:aspect-auto lg:h-full lg:rounded-none"
      fallback={
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          priority
          sizes="(min-width: 1024px) 62vw, 100vw"
          className="h-full w-full object-cover object-right"
        />
      }
    />
  );
}
