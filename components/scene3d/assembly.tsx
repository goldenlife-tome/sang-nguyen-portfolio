"use client";

import { useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";
import { easeInOutCubic, segment } from "./timeline";
import type { SceneClock, Vec3 } from "./types";

interface AssemblyProps {
  clock: SceneClock;
  /** Offset the group starts at; it glides to the origin over the window. */
  from: Vec3;
  start: number;
  duration: number;
  ease?: (x: number) => number;
  children: ReactNode;
}

/**
 * Translates its children from an offset to their final coordinates.
 * Children are authored in final world coordinates, and nested assemblies compose.
 */
export function Assembly({ clock, from, start, duration, ease = easeInOutCubic, children }: AssemblyProps) {
  const group = useRef<THREE.Group>(null);

  useFrame(() => {
    const node = group.current;
    if (!node) return;
    const remaining = 1 - ease(segment(clock.t, start, duration));
    node.position.set(from[0] * remaining, from[1] * remaining, from[2] * remaining);
  });

  return (
    <group ref={group} position={from as [number, number, number]}>
      {children}
    </group>
  );
}
