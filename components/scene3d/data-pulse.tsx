"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { bell, clamp01, easeInOutSine } from "./timeline";
import type { SceneClock } from "./types";

let glowTexture: THREE.CanvasTexture | null = null;

function getGlowTexture() {
  if (glowTexture) return glowTexture;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(0.25, "rgba(255,255,255,0.45)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
  }
  glowTexture = new THREE.CanvasTexture(canvas);
  glowTexture.colorSpace = THREE.SRGBColorSpace;
  return glowTexture;
}

export interface DataPulseProps {
  clock: SceneClock;
  path: THREE.Curve<THREE.Vector3>;
  /** Timeline second at which the first signal leaves. */
  activateAt: number;
  /** Seconds a signal takes to cross the path. */
  travel: number;
  /** Seconds between ambient repeats after the first signal. */
  interval: number;
  reverse?: boolean;
  color?: string;
}

/** A restrained luminous signal travelling along a connection, with an arrival glow. */
export function DataPulse({
  clock,
  path,
  activateAt,
  travel,
  interval,
  reverse = false,
  color = "#7fe6ff",
}: DataPulseProps) {
  const bead = useRef<THREE.Mesh>(null);
  const halo = useRef<THREE.Sprite>(null);
  const arrival = useRef<THREE.Sprite>(null);

  const resources = useMemo(() => {
    const tint = new THREE.Color(color).multiplyScalar(2.2);
    return {
      beadGeometry: new THREE.SphereGeometry(0.062, 16, 12),
      beadMaterial: new THREE.MeshBasicMaterial({ color: tint, toneMapped: false }),
      haloMaterial: new THREE.SpriteMaterial({
        map: getGlowTexture(),
        color,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
      arrivalMaterial: new THREE.SpriteMaterial({
        map: getGlowTexture(),
        color,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
      endPoint: path.getPointAt(reverse ? 0 : 1),
      endTangent: path.getTangentAt(reverse ? 0 : 1),
    };
  }, [color, path, reverse]);

  useEffect(
    () => () => {
      resources.beadGeometry.dispose();
      resources.beadMaterial.dispose();
      resources.haloMaterial.dispose();
      resources.arrivalMaterial.dispose();
    },
    [resources],
  );

  useFrame(() => {
    const local = clock.t - activateAt;
    const cycle = local < 0 ? -1 : interval > 0 ? local % interval : local;
    const showing = cycle >= 0 && !clock.reducedMotion;
    const progress = showing ? cycle / travel : 2;
    const travelling = showing && progress <= 1;

    if (bead.current && halo.current) {
      bead.current.visible = travelling;
      halo.current.visible = travelling;
      if (travelling) {
        const u = easeInOutSine(clamp01(reverse ? 1 - progress : progress));
        const point = path.getPointAt(u);
        bead.current.position.copy(point);
        halo.current.position.copy(point);
        halo.current.scale.setScalar(0.36 + 0.1 * bell(progress));
        resources.haloMaterial.opacity = 0.55 * bell(Math.min(1, progress * 1.15));
      }
    }

    if (arrival.current) {
      const since = showing ? cycle - travel : -1;
      const flash = since >= 0 && since < 1.4 ? Math.pow(1 - since / 1.4, 2) : 0;
      arrival.current.visible = flash > 0.01;
      resources.arrivalMaterial.opacity = flash * 0.8;
    }
  });

  const arrivalPosition = resources.endPoint
    .clone()
    .addScaledVector(resources.endTangent, reverse ? 0.22 : -0.22);

  return (
    <group>
      <mesh ref={bead} geometry={resources.beadGeometry} material={resources.beadMaterial} visible={false} />
      <sprite ref={halo} material={resources.haloMaterial} visible={false} />
      <sprite
        ref={arrival}
        material={resources.arrivalMaterial}
        position={arrivalPosition}
        scale={0.9}
        visible={false}
      />
    </group>
  );
}
