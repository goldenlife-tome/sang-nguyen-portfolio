import type { CameraConfig } from "@/components/scene3d/camera-rig";
import type { CausticPatch } from "@/components/scene3d/studio-environment";
import type { Vec3 } from "@/components/scene3d/types";

/** Timeline second at which the opening assembly is complete. */
export const HERO_COMPLETE_AT = 10;

type GlassKind = "clear" | "lite";

export interface SlabSpec {
  position: Vec3;
  /** Width, height, depth. */
  size: Vec3;
}

export interface TowerSpec {
  id: string;
  base: Vec3;
  /** Width, depth, height. */
  size: Vec3;
  glass: GlassKind;
  grow: { from: number; start: number; duration: number };
}

export interface PlatformSpec {
  id: string;
  position: Vec3;
  /** Width, height, depth. */
  size: Vec3;
  from: Vec3;
  start: number;
  duration: number;
}

export interface LevelSpec {
  id: string;
  offset: Vec3;
  start: number;
  duration: number;
  slab: SlabSpec;
  towers: TowerSpec[];
  platforms: PlatformSpec[];
  core?: CoreSpec;
  child?: LevelSpec;
}

export interface CoreSpec {
  base: Vec3;
  /** Width, depth, height. */
  size: Vec3;
  grow: { from: number; start: number; duration: number };
}

/** Foundation level 3: plinth that carries the cobalt intelligence core. */
const PLINTH: LevelSpec = {
  id: "plinth",
  offset: [0.15, 0.55, 0],
  start: 0.6,
  duration: 2.4,
  slab: { position: [0.6, 0.7, -0.3], size: [2.4, 0.28, 2.2] },
  towers: [],
  platforms: [],
  core: {
    base: [0.6, 0.84, -0.3],
    size: [1.2, 1.1, 5.0],
    grow: { from: 0.8, start: 1.4, duration: 2.2 },
  },
};

/** Foundation level 2: mid layer with the left towers and the cantilever. */
const MID_LAYER: LevelSpec = {
  id: "mid-layer",
  offset: [-0.4, 0.45, 0],
  start: 0.3,
  duration: 2.3,
  slab: { position: [-0.3, 0.42, -0.1], size: [4.6, 0.28, 3.0] },
  towers: [
    {
      id: "tower-b",
      base: [-1.2, 0.56, -0.9],
      size: [1.0, 1.0, 5.6],
      glass: "clear",
      grow: { from: 0.55, start: 1.7, duration: 2.0 },
    },
    {
      id: "tower-c",
      base: [-2.0, 0.56, 0.5],
      size: [0.9, 0.9, 3.6],
      glass: "clear",
      grow: { from: 0.55, start: 1.9, duration: 1.8 },
    },
  ],
  platforms: [
    {
      id: "cantilever",
      position: [-3.25, 2.4, 0.5],
      size: [2.9, 0.18, 1.4],
      from: [-2.2, 0, 0],
      start: 2.0,
      duration: 1.7,
    },
  ],
  child: PLINTH,
};

/** Foundation level 1: ground slab with the right-hand and front towers. */
export const HERO_LEVELS: LevelSpec = {
  id: "ground-slab",
  offset: [0, 0.35, 0],
  start: 0,
  duration: 2.2,
  slab: { position: [0.3, 0.14, 0], size: [7.8, 0.28, 4.4] },
  towers: [
    {
      id: "tower-a",
      base: [3.0, 0.28, -0.9],
      size: [1.2, 1.1, 7.2],
      glass: "clear",
      grow: { from: 0.55, start: 1.6, duration: 2.3 },
    },
    {
      id: "tower-d",
      base: [2.8, 0.28, 1.0],
      size: [1.4, 1.4, 2.4],
      glass: "clear",
      grow: { from: 0.5, start: 1.9, duration: 1.8 },
    },
    {
      id: "tower-e",
      base: [-0.3, 0.28, 1.85],
      size: [1.6, 0.7, 1.2],
      glass: "clear",
      grow: { from: 0.5, start: 2.1, duration: 1.5 },
    },
    {
      id: "tower-f",
      base: [-3.05, 0.28, -1.2],
      size: [0.8, 0.8, 4.4],
      glass: "lite",
      grow: { from: 0.55, start: 1.8, duration: 2.0 },
    },
  ],
  platforms: [
    {
      id: "roof",
      position: [2.8, 2.75, 1.0],
      size: [1.9, 0.14, 1.7],
      from: [0, 1.2, 0],
      start: 2.4,
      duration: 1.5,
    },
  ],
  child: MID_LAYER,
};

/** Glass bridges that join previously independent structures (phase 3). */
export const HERO_BRIDGES: PlatformSpec[] = [
  {
    id: "bridge-left",
    position: [-0.35, 3.5, -0.62],
    size: [0.8, 0.14, 0.4],
    from: [0, 0.9, 0],
    start: 3.3,
    duration: 1.3,
  },
  {
    id: "bridge-right",
    position: [1.8, 4.4, -0.6],
    size: [1.4, 0.14, 0.4],
    from: [0, 0.9, 0],
    start: 3.6,
    duration: 1.3,
  },
];

export interface ConduitSpec {
  id: string;
  points: Vec3[];
  start: number;
  duration: number;
  variant?: "metal" | "channel";
}

export const HERO_CONDUITS: ConduitSpec[] = [
  { id: "core-to-front-tower", points: [[0.6, 1.6, 0.25], [0.6, 1.6, 1.0], [2.1, 1.6, 1.0]], start: 3.6, duration: 1.3 },
  {
    id: "core-to-tall-tower",
    points: [[1.2, 2.2, -0.5], [1.8, 2.2, -0.5], [1.8, 3.0, -0.5], [2.4, 3.0, -0.5]],
    start: 3.9,
    duration: 1.3,
    variant: "channel",
  },
  {
    id: "core-to-back-tower",
    points: [[0.0, 2.0, -0.7], [-0.35, 2.0, -0.7], [-0.35, 2.8, -0.7], [-0.7, 2.8, -0.7]],
    start: 4.2,
    duration: 1.1,
  },
  {
    id: "back-tower-to-slim-tower",
    points: [[-1.7, 4.4, -0.9], [-2.2, 4.4, -0.9], [-2.2, 3.8, -0.9], [-2.65, 3.8, -0.9]],
    start: 4.4,
    duration: 1.0,
  },
  { id: "slab-to-left-tower", points: [[-3.2, 0.28, 0.5], [-3.2, 1.5, 0.5], [-2.45, 1.5, 0.5]], start: 4.0, duration: 1.0 },
  { id: "cantilever-post", points: [[-4.2, 0.0, 0.5], [-4.2, 2.31, 0.5]], start: 4.6, duration: 0.9 },
  {
    id: "front-towers",
    points: [[0.5, 0.9, 1.85], [1.3, 0.9, 1.85], [1.3, 0.9, 1.4], [2.1, 0.9, 1.4]],
    start: 4.7,
    duration: 1.0,
    variant: "channel",
  },
];

export interface PulseSpec {
  conduit: string;
  activateAt: number;
  travel: number;
  interval: number;
  reverse?: boolean;
}

/** Intelligence activation (5.5-7.5s), then quiet recurring signals. */
export const HERO_PULSES: PulseSpec[] = [
  { conduit: "core-to-back-tower", activateAt: 6.0, travel: 0.9, interval: 11 },
  { conduit: "core-to-front-tower", activateAt: 6.2, travel: 1.1, interval: 13 },
  { conduit: "core-to-tall-tower", activateAt: 6.4, travel: 1.1, interval: 12 },
  { conduit: "back-tower-to-slim-tower", activateAt: 6.9, travel: 0.9, interval: 11 },
  { conduit: "front-towers", activateAt: 7.3, travel: 1.0, interval: 14, reverse: true },
];

export const HERO_ACTIVATION = { start: 5.5, duration: 2.0 };

export const HERO_CAUSTICS: CausticPatch[] = [
  { position: [-0.6, 0.012, 3.6], size: [7.5, 3.4], strength: 0.3 },
  { position: [-5.4, 0.012, 0.6], size: [4.2, 3.0], rotationY: 0.2, strength: 0.18 },
  { position: [5.2, 0.012, 2.2], size: [4.6, 2.6], rotationY: -0.15, strength: 0.16 },
];

export const HERO_CAMERA: CameraConfig = {
  fov: 26,
  target: [0.1, 3.1, -0.2],
  bounds: { width: 11, height: 8.4 },
  start: { azimuth: -0.95, elevation: 0.16, distance: 1.14 },
  end: { azimuth: -0.42, elevation: 0.2, distance: 1 },
  intro: { start: 0, duration: 9.5 },
  driftStart: 8,
  drift: { azimuth: 0.035, elevation: 0.012, period: 46 },
  parallax: { azimuth: 0.05, elevation: 0.02 },
  offsetX: { wide: 0.07, stacked: 0 },
};
