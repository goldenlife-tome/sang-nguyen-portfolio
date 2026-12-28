"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";
import { useRoundedBox } from "./paths";
import { easeInOutCubic, lerp, segment } from "./timeline";
import type { SceneClock, Vec3 } from "./types";

interface SolidProps {
  position: Vec3;
  size: Vec3;
  material: THREE.Material;
  radius?: number;
  segments: number;
}

function GlassSolid({ position, size, material, radius = 0.04, segments }: SolidProps) {
  const geometry = useRoundedBox(size[0], size[1], size[2], radius, segments);
  return <mesh position={position as [number, number, number]} geometry={geometry} material={material} />;
}

/** Stacked foundation layer with a visible physical thickness. */
export function GlassFoundation(props: SolidProps) {
  return <GlassSolid radius={0.04} {...props} />;
}

/** Horizontal plate, bridge or cantilever. Motion is handled by a wrapping Assembly. */
export function GlassPlatform(props: SolidProps) {
  return <GlassSolid radius={0.03} {...props} />;
}

export interface GrowWindow {
  from: number;
  start: number;
  duration: number;
}

interface TowerProps {
  clock: SceneClock;
  /** Centre of the tower footprint at its base. */
  base: Vec3;
  /** Width, depth, height. */
  size: Vec3;
  material: THREE.Material;
  grow: GrowWindow;
  segments: number;
  radius?: number;
}

/** Tower that rises from its base so it never intersects the surface it stands on. */
export function GlassTower({ clock, base, size, material, grow, segments, radius = 0.045 }: TowerProps) {
  const group = useRef<THREE.Group>(null);
  const geometry = useRoundedBox(size[0], size[2], size[1], radius, segments);

  useFrame(() => {
    const node = group.current;
    if (!node) return;
    const progress = easeInOutCubic(segment(clock.t, grow.start, grow.duration));
    node.scale.y = lerp(grow.from, 1, progress);
  });

  return (
    <group ref={group} position={base as [number, number, number]} scale={[1, grow.from, 1]}>
      <mesh position={[0, size[2] / 2, 0]} geometry={geometry} material={material} />
    </group>
  );
}
