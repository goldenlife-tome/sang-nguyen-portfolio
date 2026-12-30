import type { QualitySettings, SceneClock } from "./types";

const HIGH: QualitySettings = {
  tier: "high",
  dpr: [1, 1.15],
  fpsCap: 18,
  transmissionScale: 0.45,
  contactShadowResolution: 512,
  envResolution: 64,
  tubeRadialSegments: 12,
  tubeSegmentsPerUnit: 36,
  bevelSegments: 4,
  parallax: true,
};

const LOW: QualitySettings = {
  tier: "low",
  dpr: [1, 1],
  fpsCap: 12,
  transmissionScale: 0.25,
  contactShadowResolution: 256,
  envResolution: 64,
  tubeRadialSegments: 6,
  tubeSegmentsPerUnit: 18,
  bevelSegments: 2,
  parallax: false,
};

export function detectQuality(): QualitySettings {
  const small = window.matchMedia("(max-width: 767px)").matches;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const cores = navigator.hardwareConcurrency ?? 8;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  const connection = (navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
  }).connection;
  const constrainedConnection =
    connection?.saveData === true ||
    connection?.effectiveType === "slow-2g" ||
    connection?.effectiveType === "2g";
  return small || coarse || cores <= 4 || memory <= 4 || constrainedConnection ? LOW : HIGH;
}

export function createClock(): SceneClock {
  return {
    t: 0,
    running: false,
    reducedMotion: false,
    settleFrames: 45,
    pointer: { x: 0, y: 0 },
  };
}

export function hasWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}
