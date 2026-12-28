"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { StudioMaterials } from "@/components/scene3d/materials";
import type { SceneClock } from "@/components/scene3d/types";
import { HERO_FACTORY_START } from "./hero-config";

const TRACK_Z = 2.55;
const PRODUCT_START = -3.85;
const PRODUCT_END = 3.85;
const SCANNER_X = -1.2;
const PRODUCT_COUNT = 3;
const PRODUCT_SPACING = 1.05;
const ROLLER_POSITIONS = [
  -3.85, -3.3, -2.75, -2.2, -1.65, -1.1, -0.55, 0,
  0.55, 1.1, 1.65, 2.2, 2.75, 3.3, 3.85,
] as const;

interface FactoryLineProps {
  clock: SceneClock;
  materials: StudioMaterials;
}

export function FactoryLine({ clock, materials }: FactoryLineProps) {
  const products = useRef<Array<THREE.Group | null>>([]);
  const rollers = useRef<Array<THREE.Mesh | null>>([]);
  const scanner = useRef<THREE.PointLight>(null);

  const geometry = useMemo(
    () => ({
      bed: new THREE.BoxGeometry(8.6, 0.18, 0.68),
      belt: new THREE.BoxGeometry(8.3, 0.025, 0.42),
      guide: new THREE.BoxGeometry(8.3, 0.012, 0.035),
      rail: new THREE.BoxGeometry(8.45, 0.16, 0.045),
      support: new THREE.BoxGeometry(0.16, 0.18, 0.16),
      roller: new THREE.CylinderGeometry(0.055, 0.055, 0.62, 16),
      scannerPost: new THREE.BoxGeometry(0.14, 1.45, 0.14),
      scannerBeam: new THREE.BoxGeometry(0.15, 0.12, 0.92),
      scannerPanel: new THREE.BoxGeometry(0.58, 0.1, 0.22),
      product: new THREE.BoxGeometry(0.7, 0.42, 0.36),
      productBand: new THREE.BoxGeometry(0.72, 0.05, 0.38),
    }),
    [],
  );

  useEffect(
    () => () => {
      Object.values(geometry).forEach((item) => item.dispose());
    },
    [geometry],
  );

  useFrame((_, delta) => {
    const active = clock.t >= HERO_FACTORY_START;
    const elapsed = Math.max(0, clock.t - HERO_FACTORY_START);
    const idleProgress = (-3.55 - PRODUCT_START) / (PRODUCT_END - PRODUCT_START);
    products.current.forEach((product, index) => {
      if (!product) return;
      const progress =
        (idleProgress +
          (index * PRODUCT_SPACING) / (PRODUCT_END - PRODUCT_START) +
          (active && !clock.reducedMotion ? elapsed / 5.2 : 0)) %
        1;
      product.position.set(
        PRODUCT_START + (PRODUCT_END - PRODUCT_START) * progress,
        0.78,
        TRACK_Z,
      );
    });

    rollers.current.forEach((roller) => {
      if (roller && active && !clock.reducedMotion) roller.rotation.x += delta * 2.2;
    });

    const scanning =
      active &&
      !clock.reducedMotion &&
      products.current.some((product) => product && Math.abs(product.position.x - SCANNER_X) < 0.42);
    if (scanner.current) scanner.current.intensity = scanning ? 2.4 : 0;
  });

  return (
    <group>
      <mesh position={[0, 0.45, TRACK_Z]} geometry={geometry.bed} material={materials.brushed} />
      <mesh position={[0, 0.555, TRACK_Z]} geometry={geometry.belt} material={materials.foundation} />
      <mesh position={[0, 0.574, TRACK_Z]} geometry={geometry.guide} material={materials.channel} />
      {[-1, 1].map((side) => (
        <mesh
          key={`track-rail-${side}`}
          position={[0, 0.64, TRACK_Z + side * 0.29]}
          geometry={geometry.rail}
          material={materials.brushed}
        />
      ))}
      {[-3.5, -1.2, 1.2, 3.5].map((x) => (
        <mesh
          key={`track-support-${x}`}
          position={[x, 0.34, TRACK_Z]}
          geometry={geometry.support}
          material={materials.brushed}
        />
      ))}
      {ROLLER_POSITIONS.map((x, index) => (
        <mesh
          key={`track-roller-${index}`}
          ref={(node) => {
            rollers.current[index] = node;
          }}
          position={[x, 0.53, TRACK_Z]}
          rotation={[0, 0, Math.PI / 2]}
          geometry={geometry.roller}
          material={materials.platinum}
        />
      ))}

      {[-1, 1].map((side) => (
        <mesh
          key={`scanner-post-${side}`}
          position={[SCANNER_X, 1.31, TRACK_Z + side * 0.37]}
          geometry={geometry.scannerPost}
          material={materials.platinum}
        />
      ))}
      <mesh position={[SCANNER_X, 2.04, TRACK_Z]} geometry={geometry.scannerBeam} material={materials.platinum} />
      <mesh position={[SCANNER_X, 1.66, TRACK_Z]} geometry={geometry.scannerPanel} material={materials.channel} />
      <pointLight ref={scanner} position={[SCANNER_X, 1.5, TRACK_Z]} color="#c19cff" intensity={0} distance={2.8} decay={2} />

      {Array.from({ length: PRODUCT_COUNT }, (_, index) => (
        <group
          key={`workpiece-${index}`}
          ref={(node) => {
            products.current[index] = node;
          }}
          position={[0, 0.78, TRACK_Z]}
        >
          <mesh geometry={geometry.product} material={materials.workpiece} />
          <mesh position={[0, 0.19, 0]} geometry={geometry.productBand} material={materials.channel} />
        </group>
      ))}
    </group>
  );
}
