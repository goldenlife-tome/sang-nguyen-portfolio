"use client";

import { useEffect, useMemo } from "react";
import { Assembly } from "@/components/scene3d/assembly";
import { Conduit } from "@/components/scene3d/conduit";
import { DataPulse } from "@/components/scene3d/data-pulse";
import { GlassFoundation, GlassPlatform, GlassTower } from "@/components/scene3d/glass-parts";
import { useStudioMaterials, type StudioMaterials } from "@/components/scene3d/materials";
import { roundedPath } from "@/components/scene3d/paths";
import { SceneCanvas } from "@/components/scene3d/scene-canvas";
import { StudioEnvironment } from "@/components/scene3d/studio-environment";
import type { QualitySettings, SceneClock, SceneComponentProps } from "@/components/scene3d/types";
import * as THREE from "three";
import { FactoryLine } from "./factory-line";
import {
  HERO_BRIDGES,
  HERO_CAMERA,
  HERO_CAUSTICS,
  HERO_CONDUITS,
  HERO_FOUNDATION,
  HERO_LEVELS,
  HERO_PULSES,
  type LevelSpec,
  type PlatformSpec,
  type TowerSpec,
} from "./hero-config";
import { ArchitectureSpine } from "./architecture-spine";

const TOWER_MATERIALS: Record<TowerSpec["glass"], keyof StudioMaterials> = {
  clear: "glassThick",
  lite: "glassLite",
  workflow: "workflowGlass",
  service: "serviceGlass",
  cloud: "cloudGlass",
  analytics: "analyticsGlass",
  workplace: "workplaceGlass",
  intelligence: "intelligenceGlass",
};

interface SharedProps {
  clock: SceneClock;
  materials: StudioMaterials;
  quality: QualitySettings;
}

function BridgeRailings({ spec, material }: { spec: PlatformSpec; material: THREE.Material }) {
  const rail = useMemo(() => new THREE.BoxGeometry(spec.size[0] - 0.08, 0.045, 0.035), [spec.size]);
  useEffect(() => () => rail.dispose(), [rail]);
  const railY = spec.position[1] + spec.size[1] / 2 + 0.055;
  const railOffset = spec.size[2] / 2 - 0.025;

  return (
    <>
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[spec.position[0], railY, spec.position[2] + side * railOffset]}
          geometry={rail}
          material={material}
        />
      ))}
    </>
  );
}

function Platform({
  spec,
  clock,
  materials,
  quality,
  material = "glassThin",
}: SharedProps & { spec: PlatformSpec; material?: keyof StudioMaterials }) {
  return (
    <Assembly clock={clock} from={spec.from} start={spec.start} duration={spec.duration}>
      <GlassPlatform
        position={spec.position}
        size={spec.size}
        material={materials[material]}
        segments={quality.bevelSegments}
      />
      {spec.railing && <BridgeRailings spec={spec} material={materials.brushed} />}
    </Assembly>
  );
}

function Level({ spec, clock, materials, quality }: SharedProps & { spec: LevelSpec }) {
  return (
    <Assembly clock={clock} from={[spec.offset[0], -spec.offset[1], spec.offset[2]]} start={spec.start} duration={spec.duration}>
      <GlassFoundation
        position={spec.slab.position}
        size={spec.slab.size}
        material={materials.glassThin}
        segments={quality.bevelSegments}
      />
      {spec.towers.map((tower) => (
        <GlassTower
          key={tower.id}
          clock={clock}
          base={tower.base}
          size={tower.size}
          material={materials[TOWER_MATERIALS[tower.glass]]}
          frameMaterial={materials.brushed}
          grow={tower.grow}
          segments={quality.bevelSegments}
        />
      ))}
      {spec.platforms.map((platform) => (
        <Platform key={platform.id} spec={platform} clock={clock} materials={materials} quality={quality} />
      ))}
      {spec.core && <ArchitectureSpine clock={clock} spec={spec.core} materials={materials} quality={quality} />}
      {spec.child && <Level spec={spec.child} clock={clock} materials={materials} quality={quality} />}
    </Assembly>
  );
}

function HeroComposition({ clock, quality }: Omit<SharedProps, "materials">) {
  const materials = useStudioMaterials(quality);
  const conduits = useMemo(
    () =>
      HERO_CONDUITS.map((conduit) => ({
        ...conduit,
        path: roundedPath(conduit.points, 0.2),
      })),
    [],
  );
  const pathById = useMemo(() => new Map(conduits.map((conduit) => [conduit.id, conduit.path])), [conduits]);

  return (
    <>
      <StudioEnvironment
        clock={clock}
        quality={quality}
        materials={materials}
        settleAt={10}
        caustics={HERO_CAUSTICS}
        causticsAppearAt={3}
      />

      <Platform spec={HERO_FOUNDATION} clock={clock} materials={materials} quality={quality} material="foundation" />

      <Level spec={HERO_LEVELS} clock={clock} materials={materials} quality={quality} />

      <FactoryLine clock={clock} materials={materials} />

      {HERO_BRIDGES.map((bridge) => (
        <Platform key={bridge.id} spec={bridge} clock={clock} materials={materials} quality={quality} />
      ))}

      {conduits.map((conduit) => (
        <Conduit
          key={conduit.id}
          clock={clock}
          path={conduit.path}
          materials={materials}
          quality={quality}
          start={conduit.start}
          duration={conduit.duration}
          variant={conduit.variant}
        />
      ))}

      {HERO_PULSES.map((pulse) => {
        const path = pathById.get(pulse.conduit);
        if (!path) return null;
        return (
          <DataPulse
            key={pulse.conduit}
            clock={clock}
            path={path}
            activateAt={pulse.activateAt}
            travel={pulse.travel}
            interval={pulse.interval}
            reverse={pulse.reverse}
          />
        );
      })}
    </>
  );
}

export default function HeroScene(props: SceneComponentProps) {
  return (
    <SceneCanvas {...props} camera={HERO_CAMERA}>
      <HeroComposition clock={props.clock} quality={props.quality} />
    </SceneCanvas>
  );
}
