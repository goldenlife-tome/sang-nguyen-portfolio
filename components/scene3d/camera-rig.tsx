"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { damp, easeInOutCubic, lerp, segment, smoothstep } from "./timeline";
import type { QualitySettings, SceneClock, Vec3 } from "./types";

interface Pose {
  /** Radians around the vertical axis; negative values view the scene from the left. */
  azimuth: number;
  elevation: number;
  /** Multiplier on the distance that fits the scene bounds. */
  distance: number;
}

export interface CameraConfig {
  fov: number;
  target: Vec3;
  /** Projected extents the camera must keep in frame. */
  bounds: { width: number; height: number };
  start: Pose;
  end: Pose;
  intro: { start: number; duration: number };
  orbit?: { start: number; radiansPerSecond: number };
  driftStart: number;
  drift: { azimuth: number; elevation: number; period: number };
  parallax: { azimuth: number; elevation: number };
  /** Shift of the framed content as a fraction of canvas width (positive moves it right). */
  offsetX: { wide: number; stacked: number };
}

export function fitDistance(fov: number, aspect: number, bounds: { width: number; height: number }) {
  const halfV = THREE.MathUtils.degToRad(fov) / 2;
  const fitHeight = bounds.height / 2 / Math.tan(halfV);
  const fitWidth = bounds.width / 2 / (Math.tan(halfV) * aspect);
  return Math.max(fitHeight, fitWidth);
}

interface CameraRigProps {
  clock: SceneClock;
  config: CameraConfig;
  quality: QualitySettings;
}

/** Product-cinematography camera: scripted intro, optional orbit, drift, and pointer parallax. */
export function CameraRig({ clock, config, quality }: CameraRigProps) {
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera;
  const size = useThree((state) => state.size);
  const scene = useThree((state) => state.scene);
  const smoothed = useRef({ x: 0, y: 0 });
  const target = useMemo(() => new THREE.Vector3(...config.target), [config.target]);
  const fitted = useMemo(
    () => fitDistance(config.fov, size.width / Math.max(1, size.height), config.bounds),
    [config.fov, config.bounds, size.width, size.height],
  );

  useLayoutEffect(() => {
    const wide = window.innerWidth >= 1024;
    const offset = wide ? config.offsetX.wide : config.offsetX.stacked;
    camera.fov = config.fov;
    camera.near = 0.5;
    camera.far = 400;
    camera.setViewOffset(size.width, size.height, -size.width * offset, 0, size.width, size.height);
    camera.updateProjectionMatrix();
    return () => camera.clearViewOffset();
  }, [camera, config, size.width, size.height]);

  useEffect(() => {
    if (!quality.parallax || clock.reducedMotion) return;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      clock.pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      clock.pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [clock, quality.parallax]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    const t = clock.t;
    const intro = easeInOutCubic(segment(t, config.intro.start, config.intro.duration));
    let azimuth = lerp(config.start.azimuth, config.end.azimuth, intro);
    let elevation = lerp(config.start.elevation, config.end.elevation, intro);
    const distance = fitted * lerp(config.start.distance, config.end.distance, intro);

    if (!clock.reducedMotion) {
      if (config.orbit) {
        const orbitTime = Math.max(0, t - config.orbit.start);
        azimuth += (orbitTime * config.orbit.radiansPerSecond) % (Math.PI * 2);
      }

      const drift = smoothstep(config.driftStart, config.driftStart + 3, t);
      const phase = (t * Math.PI * 2) / config.drift.period;
      azimuth += Math.sin(phase) * config.drift.azimuth * drift;
      elevation += Math.sin(phase * 0.6 + 1.3) * config.drift.elevation * drift;

      if (clock.running && quality.parallax) {
        smoothed.current.x = damp(smoothed.current.x, clock.pointer.x, 2.4, dt);
        smoothed.current.y = damp(smoothed.current.y, clock.pointer.y, 2.4, dt);
      }
      azimuth += smoothed.current.x * config.parallax.azimuth;
      elevation -= smoothed.current.y * config.parallax.elevation;
    }

    const horizontal = Math.cos(elevation) * distance;
    camera.position.set(
      target.x + Math.sin(azimuth) * horizontal,
      target.y + Math.sin(elevation) * distance,
      target.z + Math.cos(azimuth) * horizontal,
    );
    camera.lookAt(target);

    if (scene.fog instanceof THREE.Fog) {
      scene.fog.near = distance * 1.55;
      scene.fog.far = distance * 3.4;
    }
  });

  return null;
}
