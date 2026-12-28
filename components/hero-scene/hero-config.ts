import type { CameraConfig } from "@/components/scene3d/camera-rig";
import type { CausticPatch } from "@/components/scene3d/studio-environment";
import type { Vec3 } from "@/components/scene3d/types";

/** Timeline point after the bridges and service connections have finished assembling. */
export const HERO_BUILD_COMPLETE_AT = 5.8;
export const HERO_OPERATION_START = 7;
/** Timeline point used to show a fully built, active scene for reduced motion. */
export const HERO_COMPLETE_AT = 11;
export const HERO_FACTORY_START = HERO_OPERATION_START + 1.7;

type GlassKind = "clear" | "lite" | "workflow" | "service" | "cloud" | "analytics" | "workplace" | "intelligence";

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
  railing?: boolean;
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

/** A dark, wider plinth gives the glass factory a grounded architectural base. */
export const HERO_FOUNDATION: PlatformSpec = {
  id: "foundation-plinth",
  position: [0, -0.07, 0],
  size: [10.5, 0.22, 6.1],
  from: [0, -0.55, 0],
  start: 0,
  duration: 1.5,
};

/** A connected digital factory: one site plane supports the control tower and glass work cells. */
export const HERO_LEVELS: LevelSpec = {
  id: "digital-factory",
  offset: [0, 0.25, 0],
  start: 0,
  duration: 1.8,
  slab: { position: [0, 0.14, 0], size: [10, 0.28, 5.8] },
  towers: [
    {
      id: "azure-services",
      base: [3.25, 0.28, -1.4],
      size: [1.1, 1.05, 2.55],
      glass: "cloud",
      grow: { from: 0.42, start: 1.6, duration: 1.8 },
    },
    {
      id: "data-analytics",
      base: [2.95, 0.28, 1.15],
      size: [1.35, 1.15, 1.8],
      glass: "analytics",
      grow: { from: 0.45, start: 1.9, duration: 1.6 },
    },
    {
      id: "automation-workflows",
      base: [-0.65, 0.28, 1.65],
      size: [1.4, 0.9, 1.45],
      glass: "intelligence",
      grow: { from: 0.4, start: 2.0, duration: 1.6 },
    },
    {
      id: "m365-workplace",
      base: [-3.6, 0.28, -1.4],
      size: [1.05, 1.0, 2.05],
      glass: "workplace",
      grow: { from: 0.45, start: 1.8, duration: 1.7 },
    },
    {
      id: "dotnet-services",
      base: [1.8, 0.28, -0.75],
      size: [1.35, 1.05, 2.35],
      glass: "service",
      grow: { from: 0.48, start: 1.7, duration: 1.8 },
    },
    {
      id: "power-platform-apps",
      base: [-2.3, 0.28, -0.75],
      size: [1.45, 1.05, 2.0],
      glass: "workflow",
      grow: { from: 0.42, start: 1.9, duration: 1.7 },
    },
    {
      id: "power-platform-data",
      base: [-2.3, 0.28, 0.75],
      size: [1.2, 0.95, 1.45],
      glass: "workflow",
      grow: { from: 0.4, start: 2.1, duration: 1.5 },
    },
  ],
  platforms: [
    {
      id: "azure-cap",
      position: [3.25, 2.88, -1.4],
      size: [1.65, 0.12, 1.55],
      from: [0, 0.65, 0],
      start: 2.5,
      duration: 1.25,
    },
    {
      id: "workflow-cantilever",
      position: [-2.15, 2.05, 0.7],
      size: [2.8, 0.14, 1.1],
      from: [-1.2, 0, 0],
      start: 2.4,
      duration: 1.4,
      railing: true,
    },
  ],
  core: {
    base: [0.35, 0.28, -0.2],
    size: [1.2, 1.2, 3.8],
    grow: { from: 0.35, start: 2.6, duration: 2.0 },
  },
};

/** Raised walkways connect the production cells to the central control spine. */
export const HERO_BRIDGES: PlatformSpec[] = [
  {
    id: "power-platform-bridge",
    position: [-0.85, 1.9, -0.75],
    size: [1.9, 0.12, 0.38],
    from: [-0.8, 0.42, 0],
    start: 3.3,
    duration: 1.2,
    railing: true,
  },
  {
    id: "dotnet-api-bridge",
    position: [1.35, 2.0, -0.75],
    size: [1.45, 0.12, 0.38],
    from: [0.8, 0.42, 0],
    start: 3.6,
    duration: 1.2,
    railing: true,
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
  {
    id: "power-platform-to-hub",
    points: [[-1.575, 1.35, -0.75], [-1.0, 1.35, -0.75], [-1.0, 1.35, -0.2], [-0.25, 1.35, -0.2]],
    start: 3.8,
    duration: 1.0,
    variant: "channel",
  },
  {
    id: "hub-to-dotnet",
    points: [[0.95, 1.8, -0.2], [1.2, 1.8, -0.2], [1.2, 1.8, -0.75], [1.125, 1.8, -0.75]],
    start: 4.0,
    duration: 1.0,
    variant: "channel",
  },
  {
    id: "dotnet-to-azure",
    points: [[2.475, 1.55, -0.75], [2.75, 1.55, -0.75], [2.75, 1.55, -1.4], [2.7, 1.55, -1.4]],
    start: 4.2,
    duration: 1.0,
  },
  {
    id: "hub-to-analytics",
    points: [[0.95, 1.25, 0.2], [1.35, 1.25, 0.2], [1.35, 1.25, 1.15], [2.275, 1.25, 1.15]],
    start: 4.4,
    duration: 1.05,
  },
  {
    id: "workflow-to-analytics",
    points: [[0.05, 1.0, 1.65], [0.8, 1.0, 1.65], [0.8, 1.0, 1.15], [2.275, 1.0, 1.15]],
    start: 4.7,
    duration: 0.9,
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

/** Connections start carrying data after the architecture is fully assembled. */
export const HERO_PULSES: PulseSpec[] = [
  { conduit: "power-platform-to-hub", activateAt: 9.0, travel: 0.9, interval: 4.8 },
  { conduit: "hub-to-dotnet", activateAt: 9.3, travel: 1.1, interval: 5.4 },
  { conduit: "dotnet-to-azure", activateAt: 9.6, travel: 1.0, interval: 5.8 },
  { conduit: "hub-to-analytics", activateAt: 10.0, travel: 1.05, interval: 6.2 },
  { conduit: "workflow-to-analytics", activateAt: 10.3, travel: 0.9, interval: 5.1, reverse: true },
];

export const HERO_ACTIVATION = { start: HERO_OPERATION_START, duration: 1.7 };

export const HERO_CAUSTICS: CausticPatch[] = [
  { position: [-0.4, 0.012, 2.7], size: [8.4, 3.6], strength: 0.26 },
  { position: [-4.8, 0.012, 0.2], size: [3.8, 2.8], rotationY: 0.2, strength: 0.15 },
  { position: [4.6, 0.012, 1.8], size: [4.0, 2.5], rotationY: -0.15, strength: 0.14 },
];

export const HERO_CAMERA: CameraConfig = {
  fov: 26,
  target: [0.7, 2.0, 0],
  bounds: { width: 12.5, height: 6.2 },
  start: { azimuth: -1.05, elevation: 0.2, distance: 1.14 },
  end: { azimuth: -0.78, elevation: 0.31, distance: 1.02 },
  intro: { start: 0, duration: HERO_BUILD_COMPLETE_AT },
  orbit: { start: 0, radiansPerSecond: (Math.PI * 2) / 42 },
  driftStart: 8,
  drift: { azimuth: 0.018, elevation: 0.009, period: 46 },
  parallax: { azimuth: 0.05, elevation: 0.02 },
  offsetX: { wide: 0.07, stacked: 0 },
};
