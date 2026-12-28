"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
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
  frameMaterial: THREE.Material;
  grow: GrowWindow;
  segments: number;
  radius?: number;
}

/** Tower that rises from its base so it never intersects the surface it stands on. */
export function GlassTower({
  clock,
  base,
  size,
  material,
  frameMaterial,
  grow,
  segments,
  radius = 0.045,
}: TowerProps) {
  const group = useRef<THREE.Group>(null);
  const [width, depth, height] = size;
  const frameWidth = 0.055;
  const panelGeometry = useRoundedBox(width - frameWidth * 2, height, depth - frameWidth * 2, radius * 0.55, segments);
  const frameGeometry = useMemo(
    () => ({
      post: new THREE.BoxGeometry(frameWidth, height, frameWidth),
      xRail: new THREE.BoxGeometry(width - frameWidth * 2, frameWidth, frameWidth),
      zRail: new THREE.BoxGeometry(frameWidth, frameWidth, depth - frameWidth * 2),
      cap: new THREE.BoxGeometry(width + frameWidth, frameWidth, depth + frameWidth),
    }),
    [width, depth, height],
  );
  useEffect(
    () => () => {
      Object.values(frameGeometry).forEach((geometry) => geometry.dispose());
    },
    [frameGeometry],
  );

  useFrame(() => {
    const node = group.current;
    if (!node) return;
    const progress = easeInOutCubic(segment(clock.t, grow.start, grow.duration));
    node.scale.y = lerp(grow.from, 1, progress);
  });

  const x = width / 2 - frameWidth / 2;
  const z = depth / 2 - frameWidth / 2;
  const beltY = height * 0.56;

  return (
    <group ref={group} position={base as [number, number, number]} scale={[1, grow.from, 1]}>
      <mesh position={[0, height / 2, 0]} geometry={panelGeometry} material={material} />
      {[
        [-x, -z],
        [-x, z],
        [x, -z],
        [x, z],
      ].map(([postX, postZ], index) => (
        <mesh
          key={`frame-post-${index}`}
          position={[postX, height / 2, postZ]}
          geometry={frameGeometry.post}
          material={frameMaterial}
        />
      ))}
      {[-z, z].map((railZ, index) => (
        <mesh
          key={`frame-x-rail-${index}`}
          position={[0, beltY, railZ]}
          geometry={frameGeometry.xRail}
          material={frameMaterial}
        />
      ))}
      {[-x, x].map((railX, index) => (
        <mesh
          key={`frame-z-rail-${index}`}
          position={[railX, beltY, 0]}
          geometry={frameGeometry.zRail}
          material={frameMaterial}
        />
      ))}
      {[frameWidth / 2, height - frameWidth / 2].map((capY, index) => (
        <mesh
          key={`frame-cap-${index}`}
          position={[0, capY, 0]}
          geometry={frameGeometry.cap}
          material={frameMaterial}
        />
      ))}
    </group>
  );
}
