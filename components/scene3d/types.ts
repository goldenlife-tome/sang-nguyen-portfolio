import type { ComponentType } from "react";

export type Vec3 = readonly [number, number, number];

/**
 * Mutable animation state shared between React (controls) and the render loop.
 * It is intentionally a plain object so the loop never triggers React updates.
 */
export interface SceneClock {
  /** Seconds on the deterministic timeline. Keeps growing; phases clamp. */
  t: number;
  running: boolean;
  reducedMotion: boolean;
  /** Extra frames to render while paused or in reduced motion so the scene settles. */
  settleFrames: number;
  /** Normalised pointer position in the range -1..1. */
  pointer: { x: number; y: number };
}

export interface QualitySettings {
  tier: "high" | "low";
  dpr: readonly [number, number];
  /** null means uncapped (display refresh rate). */
  fpsCap: number | null;
  transmissionScale: number;
  contactShadowResolution: number;
  envResolution: number;
  tubeRadialSegments: number;
  tubeSegmentsPerUnit: number;
  bevelSegments: number;
  parallax: boolean;
}

export interface SceneComponentProps {
  clock: SceneClock;
  /** Whether the render loop should be running continuously. */
  active: boolean;
  quality: QualitySettings;
  onReady: () => void;
  onContextLost: () => void;
}

export type SceneComponent = ComponentType<SceneComponentProps>;
