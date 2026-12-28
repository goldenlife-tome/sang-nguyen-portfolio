"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { easeInOutSine, easeOutCubic, segment } from "./timeline";
import type { QualitySettings, SceneClock } from "./types";
import type { StudioMaterials } from "./materials";

const UP = new THREE.Vector3(0, 1, 0);

export interface ConduitProps {
  clock: SceneClock;
  path: THREE.CurvePath<THREE.Vector3>;
  materials: StudioMaterials;
  quality: QualitySettings;
  start: number;
  duration: number;
  radius?: number;
  variant?: "metal" | "channel";
}

function useCollarTransform(path: THREE.Curve<THREE.Vector3>, u: number, flip: boolean) {
  return useMemo(() => {
    const point = path.getPointAt(u);
    const tangent = path.getTangentAt(u);
    if (flip) tangent.negate();
    const quaternion = new THREE.Quaternion().setFromUnitVectors(UP, tangent);
    return { point, quaternion };
  }, [path, u, flip]);
}

/** Metal fitting: socket plate seated on the glass face and a short collar. */
function Fitting({
  transform,
  radius,
  materials,
  scaleRef,
}: {
  transform: { point: THREE.Vector3; quaternion: THREE.Quaternion };
  radius: number;
  materials: StudioMaterials;
  scaleRef: React.RefObject<THREE.Group | null>;
}) {
  const geometries = useMemo(
    () => ({
      socket: new THREE.CylinderGeometry(radius * 2.6, radius * 2.6, 0.035, 32),
      collar: new THREE.CylinderGeometry(radius * 1.7, radius * 1.7, radius * 4, 32),
      ring: new THREE.TorusGeometry(radius * 1.72, radius * 0.28, 12, 32),
    }),
    [radius],
  );
  useEffect(
    () => () => {
      Object.values(geometries).forEach((geometry) => geometry.dispose());
    },
    [geometries],
  );

  return (
    <group ref={scaleRef} position={transform.point} quaternion={transform.quaternion} scale={0}>
      <mesh geometry={geometries.socket} material={materials.brushed} position={[0, 0, 0]} />
      <mesh geometry={geometries.collar} material={materials.platinum} position={[0, radius * 2.1, 0]} />
      <mesh
        geometry={geometries.ring}
        material={materials.platinum}
        position={[0, radius * 4, 0]}
        rotation={[Math.PI / 2, 0, 0]}
      />
    </group>
  );
}

/** Polished conduit that extends along its true path, with fittings at both ends. */
export function Conduit({
  clock,
  path,
  materials,
  quality,
  start,
  duration,
  radius = 0.042,
  variant = "metal",
}: ConduitProps) {
  const tube = useRef<THREE.Mesh>(null);
  const head = useRef<THREE.Mesh>(null);
  const startFitting = useRef<THREE.Group>(null);
  const endFitting = useRef<THREE.Group>(null);

  const { geometry, indexCount, headGeometry } = useMemo(() => {
    const length = path.getLength();
    const segments = Math.max(24, Math.round(length * quality.tubeSegmentsPerUnit));
    const tubeGeometry = new THREE.TubeGeometry(path, segments, radius, quality.tubeRadialSegments, false);
    const perSegment = quality.tubeRadialSegments * 6;
    return {
      geometry: tubeGeometry,
      indexCount: { perSegment, segments },
      headGeometry: new THREE.SphereGeometry(radius * 1.12, 16, 12),
    };
  }, [path, radius, quality.tubeSegmentsPerUnit, quality.tubeRadialSegments]);

  useEffect(
    () => () => {
      geometry.dispose();
      headGeometry.dispose();
    },
    [geometry, headGeometry],
  );

  const startTransform = useCollarTransform(path, 0, false);
  const endTransform = useCollarTransform(path, 1, true);
  const material = variant === "channel" ? materials.channel : materials.platinum;

  useFrame(() => {
    const progress = easeInOutSine(segment(clock.t, start, duration));
    const mesh = tube.current;
    if (mesh) {
      const drawn = Math.floor(progress * indexCount.segments);
      geometry.setDrawRange(0, drawn * indexCount.perSegment);
      mesh.visible = drawn > 0;
    }
    if (head.current) {
      const visible = progress > 0.001 && progress < 0.995;
      head.current.visible = visible;
      if (visible) head.current.position.copy(path.getPointAt(progress));
    }
    if (startFitting.current) {
      startFitting.current.scale.setScalar(easeOutCubic(segment(progress, 0.0, 0.08)));
    }
    if (endFitting.current) {
      endFitting.current.scale.setScalar(easeOutCubic(segment(progress, 0.9, 0.1)));
    }
  });

  return (
    <group>
      <mesh ref={tube} geometry={geometry} material={material} visible={false} />
      <mesh ref={head} geometry={headGeometry} material={material} visible={false} />
      <Fitting transform={startTransform} radius={radius} materials={materials} scaleRef={startFitting} />
      <Fitting transform={endTransform} radius={radius} materials={materials} scaleRef={endFitting} />
    </group>
  );
}
