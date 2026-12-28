"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useRoundedBox } from "@/components/scene3d/paths";
import type { StudioMaterials } from "@/components/scene3d/materials";
import { bell, easeInOutCubic, easeInOutSine, lerp, segment } from "@/components/scene3d/timeline";
import type { QualitySettings, SceneClock } from "@/components/scene3d/types";
import { HERO_ACTIVATION, type CoreSpec } from "./hero-config";

interface ArchitectureSpineProps {
  clock: SceneClock;
  spec: CoreSpec;
  materials: StudioMaterials;
  quality: QualitySettings;
}

/**
 * The central architecture spine uses glass, visible floor plates and an illuminated core.
 */
export function ArchitectureSpine({ clock, spec, materials, quality }: ArchitectureSpineProps) {
  const group = useRef<THREE.Group>(null);
  const glow = useRef<THREE.Mesh>(null);
  const light = useRef<THREE.PointLight>(null);
  const [width, depth, height] = spec.size;

  const shell = useRoundedBox(width, height, depth, 0.05, quality.bevelSegments);
  const interior = useMemo(
    () => ({
      spine: new THREE.BoxGeometry(width * 0.5, height * 0.92, depth * 0.5),
      glow: new THREE.BoxGeometry(width * 0.62, 0.42, depth * 0.62),
      framePost: new THREE.BoxGeometry(0.055, height, 0.055),
      cap: new THREE.BoxGeometry(width + 0.14, 0.07, depth + 0.14),
      floor: new THREE.BoxGeometry(width * 0.82, 0.045, depth * 0.82),
      spineMaterial: new THREE.MeshStandardMaterial({
        color: "#0a1c8f",
        emissive: new THREE.Color("#1535e8"),
        emissiveIntensity: 0.2,
        roughness: 0.4,
      }),
      glowMaterial: new THREE.MeshBasicMaterial({ color: new THREE.Color("#5aa0ff"), toneMapped: false }),
    }),
    [width, depth, height],
  );

  useEffect(
    () => () => {
      interior.spine.dispose();
      interior.glow.dispose();
      interior.framePost.dispose();
      interior.cap.dispose();
      interior.floor.dispose();
      interior.spineMaterial.dispose();
      interior.glowMaterial.dispose();
    },
    [interior],
  );

  useFrame(() => {
    const t = clock.t;
    const rise = easeInOutCubic(segment(t, spec.grow.start, spec.grow.duration));
    if (group.current) group.current.scale.y = lerp(spec.grow.from, 1, rise);

    const activation = easeInOutSine(segment(t, HERO_ACTIVATION.start, HERO_ACTIVATION.duration));
    const breathing = clock.reducedMotion ? 0 : 0.5 + 0.5 * Math.sin(t * 0.55);
    const energy = activation * (0.82 + 0.18 * breathing);

    materials.cobalt.emissiveIntensity = lerp(0.04, 0.5, energy);
    interior.spineMaterial.emissiveIntensity = lerp(0.2, 1.1, energy);

    // One pulse during activation, then an occasional quiet repeat.
    const since = t - (HERO_ACTIVATION.start + 0.1);
    const cycle = since < 0 ? -1 : since % 12;
    const travelling = cycle >= 0 && cycle < 1.8 && !clock.reducedMotion;
    if (glow.current) {
      glow.current.visible = travelling;
      if (travelling) {
        const u = easeInOutSine(cycle / 1.8);
        glow.current.position.y = lerp(-height * 0.42, height * 0.42, u) + height / 2;
        const intensity = 0.35 + 1.8 * bell(cycle / 1.8);
        interior.glowMaterial.color.setRGB(0.28 * intensity, 0.55 * intensity, 1.0 * intensity);
      }
    }
    if (light.current) light.current.intensity = energy * 26;
  });

  return (
    <group ref={group} position={spec.base as [number, number, number]} scale={[1, spec.grow.from, 1]}>
      <mesh position={[0, height / 2, 0]} geometry={shell} material={materials.cobalt} />
      <mesh position={[0, height / 2, 0]} geometry={interior.spine} material={interior.spineMaterial} />
      {[-1, 1].flatMap((xSide) =>
        [-1, 1].map((zSide) => (
          <mesh
            key={`spine-frame-${xSide}-${zSide}`}
            position={[xSide * (width / 2 + 0.025), height / 2, zSide * (depth / 2 + 0.025)]}
            geometry={interior.framePost}
            material={materials.brushed}
          />
        )),
      )}
      {[0.04, height - 0.04].map((y, index) => (
        <mesh
          key={`spine-cap-${index}`}
          position={[0, y, 0]}
          geometry={interior.cap}
          material={materials.brushed}
        />
      ))}
      {[0.28, 0.52, 0.76].map((heightRatio, index) => (
        <mesh
          key={`spine-floor-${index}`}
          position={[0, height * heightRatio, 0]}
          geometry={interior.floor}
          material={materials.brushed}
        />
      ))}
      <mesh ref={glow} geometry={interior.glow} material={interior.glowMaterial} visible={false} />
      <pointLight ref={light} position={[0, height * 0.45, 0.9]} color="#3d6bff" intensity={0} distance={9} decay={2} />
    </group>
  );
}
