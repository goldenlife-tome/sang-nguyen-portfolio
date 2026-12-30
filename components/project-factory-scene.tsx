"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import { useRoundedBox } from "@/components/scene3d/paths";
import { useStudioMaterials, type StudioMaterials } from "@/components/scene3d/materials";
import { createClock, detectQuality } from "@/components/scene3d/quality";
import { StudioEnvironment, type CausticPatch } from "@/components/scene3d/studio-environment";
import type { QualitySettings, SceneClock } from "@/components/scene3d/types";
import { ProjectArchitecture } from "./project-factory-architecture";
import { PROJECT_SCENES, type SceneSpec } from "./project-factory-config";

interface ProjectIdentity {
  slug: string;
  title: string;
  category: string;
}

const PROJECT_CAUSTICS: CausticPatch[] = [
  { position: [-2.7, 0.008, 1.75], size: [6.8, 2.4], strength: 0.12 },
  { position: [1.65, 0.009, -1.15], size: [4.6, 2.1], rotationY: 0.55, strength: 0.1 },
];

const CELL_GLASS: Record<SceneSpec["kind"], keyof StudioMaterials> = {
  maintenance: "serviceGlass",
  safety: "analyticsGlass",
  marine: "cloudGlass",
  tracker: "intelligenceGlass",
  workplace: "workplaceGlass",
  integration: "cloudGlass",
  "power-platform": "workflowGlass",
  invoice: "analyticsGlass",
  analytics: "analyticsGlass",
  api: "cloudGlass",
  devops: "intelligenceGlass",
  backend: "serviceGlass",
  "ai-agent": "intelligenceGlass",
};

function AssemblyStage({
  delay,
  reducedMotion,
  children,
}: {
  delay: number;
  reducedMotion: boolean;
  children: ReactNode;
}) {
  const group = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const node = group.current;
    if (!node) return;
    const progress = reducedMotion
      ? 1
      : THREE.MathUtils.clamp((clock.elapsedTime - delay) / 0.9, 0, 1);
    const eased = 1 - (1 - progress) ** 3;
    node.scale.y = Math.max(eased, 0.001);
    node.position.y = -0.22 * (1 - eased);
  });

  return <group ref={group}>{children}</group>;
}

const CAMERA_PRESETS: Record<
  SceneSpec["kind"],
  { radius: number; height: number; target: number; start: number; speed: number }
> = {
  maintenance: { radius: 8.7, height: 4.2, target: 0.78, start: -0.28, speed: 0.16 },
  safety: { radius: 9.2, height: 4.6, target: 0.82, start: 0.28, speed: -0.14 },
  marine: { radius: 10, height: 4.5, target: 0.76, start: -0.24, speed: 0.15 },
  tracker: { radius: 8.3, height: 3.7, target: 0.86, start: 0.16, speed: 0.14 },
  workplace: { radius: 9.7, height: 4.2, target: 0.82, start: -0.2, speed: -0.15 },
  integration: { radius: 8.6, height: 4.6, target: 0.95, start: 0.24, speed: 0.16 },
  "power-platform": { radius: 8.6, height: 4.1, target: 0.85, start: -0.25, speed: -0.15 },
  invoice: { radius: 9.1, height: 4, target: 0.7, start: 0.2, speed: 0.15 },
  analytics: { radius: 8.9, height: 5, target: 0.95, start: -0.24, speed: -0.14 },
  api: { radius: 8.3, height: 4.4, target: 0.84, start: 0.2, speed: 0.16 },
  devops: { radius: 9.3, height: 4, target: 0.8, start: -0.2, speed: -0.15 },
  backend: { radius: 9.2, height: 3.8, target: 0.8, start: 0.2, speed: 0.14 },
  "ai-agent": { radius: 8.4, height: 4.7, target: 0.98, start: -0.24, speed: 0.16 },
};

function OrbitCamera({
  kind,
  reducedMotion,
}: {
  kind: SceneSpec["kind"];
  reducedMotion: boolean;
}) {
  const { camera } = useThree();
  const preset = CAMERA_PRESETS[kind];

  useFrame(({ clock }) => {
    const angle = preset.start + (reducedMotion ? 0 : clock.elapsedTime * preset.speed);
    const height = preset.height + (reducedMotion ? 0 : Math.sin(clock.elapsedTime * 0.14) * 0.08);
    camera.position.set(Math.sin(angle) * preset.radius, height, Math.cos(angle) * preset.radius);
    camera.lookAt(0, preset.target, 0);
  });

  return null;
}

function GlassCell({
  position,
  size,
  glassMaterial,
  frameMaterial,
  shelfMaterial,
  quality,
}: {
  position: [number, number, number];
  size: [number, number, number];
  glassMaterial: THREE.Material;
  frameMaterial: THREE.Material;
  shelfMaterial: THREE.Material;
  quality: QualitySettings;
}) {
  const [width, height, depth] = size;
  const beam = 0.055;
  const pane = useRoundedBox(width, height, depth, 0.045, quality.bevelSegments);
  const frame = useMemo(
    () => ({
      post: new THREE.BoxGeometry(beam, height, beam),
      xRail: new THREE.BoxGeometry(width + beam, beam, beam),
      zRail: new THREE.BoxGeometry(beam, beam, depth + beam),
      shelf: new THREE.BoxGeometry(width + 0.02, 0.025, depth + 0.02),
    }),
    [beam, width, height, depth],
  );
  useEffect(
    () => () => Object.values(frame).forEach((geometry) => geometry.dispose()),
    [frame],
  );

  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]} geometry={pane} material={glassMaterial} />
      {[-1, 1].flatMap((xSide) =>
        [-1, 1].map((zSide) => (
          <mesh
            key={`frame-${xSide}-${zSide}`}
            position={[xSide * (width / 2 - beam / 2), height / 2, zSide * (depth / 2 - beam / 2)]}
            geometry={frame.post}
            material={frameMaterial}
          >
          </mesh>
        )),
      )}
      <mesh position={[0, height - beam / 2, 0]} geometry={frame.xRail} material={frameMaterial} />
      <mesh position={[0, beam / 2, 0]} geometry={frame.xRail} material={frameMaterial} />
      <mesh position={[-width / 2 + beam / 2, height / 2, 0]} geometry={frame.zRail} material={frameMaterial} />
      <mesh position={[width / 2 - beam / 2, height / 2, 0]} geometry={frame.zRail} material={frameMaterial} />
      {[0.34, 0.68].filter((level) => height > 1.25).map((level) => (
        <mesh
          key={level}
          position={[0, height * level, 0]}
          geometry={frame.shelf}
          material={shelfMaterial}
        />
      ))}
    </group>
  );
}

function RotatingGear({ accent, reducedMotion }: { accent: string; reducedMotion: boolean }) {
  const gear = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (gear.current && !reducedMotion) gear.current.rotation.z += delta * 0.38;
  });

  return (
    <group ref={gear} position={[0, 1.25, -0.42]}>
      <mesh>
        <torusGeometry args={[0.64, 0.12, 10, 28]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.16} metalness={0.62} roughness={0.28} />
      </mesh>
      <mesh>
        <cylinderGeometry args={[0.25, 0.25, 0.22, 12]} />
        <meshStandardMaterial color="#91aabd" metalness={0.72} roughness={0.28} />
      </mesh>
      {Array.from({ length: 8 }, (_, index) => {
        const angle = (index / 8) * Math.PI * 2;
        return (
          <mesh
            key={index}
            position={[Math.cos(angle) * 0.72, Math.sin(angle) * 0.72, 0]}
            rotation={[0, 0, angle]}
          >
            <boxGeometry args={[0.22, 0.2, 0.16]} />
            <meshStandardMaterial color={accent} metalness={0.65} roughness={0.28} />
          </mesh>
        );
      })}
    </group>
  );
}

function AgentNetwork({
  accent,
  secondary,
  reducedMotion,
}: {
  accent: string;
  secondary: string;
  reducedMotion: boolean;
}) {
  const orbit = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (orbit.current) orbit.current.rotation.y = reducedMotion ? 0 : clock.elapsedTime * 0.32;
  });

  return (
    <group position={[0, 1.25, -0.4]}>
      <mesh>
        <icosahedronGeometry args={[0.67, 1]} />
        <meshPhysicalMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={0.3}
          metalness={0.4}
          roughness={0.16}
          clearcoat={1}
        />
      </mesh>
      <mesh>
        <torusGeometry args={[1.18, 0.025, 8, 48]} />
        <meshStandardMaterial color={secondary} emissive={secondary} emissiveIntensity={0.28} />
      </mesh>
      <group ref={orbit}>
        {[-1, 0, 1].map((side, index) => (
          <mesh key={side} position={[side * 1.42, index === 1 ? 0.55 : -0.25, 0]}>
            <octahedronGeometry args={[0.29, 0]} />
            <meshStandardMaterial
              color={index === 1 ? secondary : accent}
              emissive={index === 1 ? secondary : accent}
              emissiveIntensity={0.18}
              metalness={0.35}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function ProjectFeature({
  spec,
  reducedMotion,
  materials,
  quality,
}: {
  spec: SceneSpec;
  reducedMotion: boolean;
  materials: StudioMaterials;
  quality: QualitySettings;
}) {
  const { accent, secondary } = spec;
  const cell = (position: [number, number, number], size: [number, number, number]) => (
    <GlassCell
      key={position.join(",")}
      position={position}
      size={size}
      glassMaterial={materials[CELL_GLASS[spec.kind]]}
      frameMaterial={materials.brushed}
      shelfMaterial={materials.platinum}
      quality={quality}
    />
  );

  switch (spec.kind) {
    case "maintenance":
      return (
        <group>
          {cell([-2.3, 0.24, -0.3], [1.25, 1.48, 1.15])}
          {cell([1.85, 0.24, -0.4], [1.2, 1.2, 1.1])}
          <RotatingGear accent={accent} reducedMotion={reducedMotion} />
          <mesh position={[0, 1.25, -0.4]}>
            <cylinderGeometry args={[0.08, 0.08, 1.2, 10]} />
            <meshStandardMaterial color={secondary} emissive={secondary} emissiveIntensity={0.12} />
          </mesh>
        </group>
      );
    case "safety":
      return (
        <group>
          {cell([-2.3, 0.24, -0.4], [1.1, 1.2, 1.05])}
          {cell([2, 0.24, -0.4], [1.15, 1.48, 1.1])}
          <mesh position={[0, 1.32, -0.35]} rotation={[0.1, 0, 0]}>
            <octahedronGeometry args={[1.04, 0]} />
            <meshPhysicalMaterial
              color={accent}
              transparent
              opacity={0.42}
              emissive={accent}
              emissiveIntensity={0.2}
              metalness={0.36}
              roughness={0.2}
              clearcoat={1}
            />
          </mesh>
          <mesh position={[0, 1.32, 0.12]}>
            <torusGeometry args={[0.42, 0.055, 8, 24]} />
            <meshStandardMaterial color="#9ab5c9" emissive={secondary} emissiveIntensity={0.14} />
          </mesh>
        </group>
      );
    case "marine":
      return (
        <group>
          <mesh position={[0, 0.92, -0.38]} rotation={[0, 0, Math.PI / 2]}>
            <coneGeometry args={[0.72, 2.85, 7]} />
            <meshStandardMaterial color={accent} metalness={0.62} roughness={0.24} />
          </mesh>
          {cell([-0.22, 0.96, -0.38], [0.82, 0.78, 0.72])}
          <mesh position={[-0.95, 1.54, -0.38]}>
            <boxGeometry args={[0.055, 0.64, 0.055]} />
            <meshStandardMaterial color="#94aec1" metalness={0.58} roughness={0.3} />
          </mesh>
          {[-2.2, 2.2].map((x) => (
            <mesh key={x} position={[x, 0.31, -0.28]}>
              <cylinderGeometry args={[0.06, 0.06, 0.9, 10]} />
              <meshStandardMaterial color={secondary} emissive={secondary} emissiveIntensity={0.18} />
            </mesh>
          ))}
        </group>
      );
    case "tracker":
      return (
        <group>
          {[-2, 0, 2].map((x, index) => (
            <group key={x}>
              <mesh position={[x, 0.47, -0.4]}>
                <boxGeometry args={[1.2, 0.42, 1.1]} />
                <meshStandardMaterial color="#152c42" metalness={0.55} roughness={0.32} />
              </mesh>
              <mesh position={[x, 0.88 + index * 0.2, -0.4]}>
                <boxGeometry args={[0.78, 0.46, 0.68]} />
                <meshStandardMaterial
                  color={index === 1 ? accent : secondary}
                  emissive={index === 1 ? accent : secondary}
                  emissiveIntensity={0.1}
                  metalness={0.45}
                  roughness={0.24}
                />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 0.69, -1.08]}>
            <boxGeometry args={[4.7, 0.045, 0.045]} />
            <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.25} />
          </mesh>
        </group>
      );
    case "workplace":
      return (
        <group>
          {[
            [-2, 0.24, -0.6, 1.2],
            [-0.7, 0.24, -0.95, 1.55],
            [0.7, 0.24, -0.55, 1.25],
            [2, 0.24, -0.9, 1.7],
          ].map(([x, y, z, height]) =>
            cell([x, y, z], [0.8, height, 0.78]),
          )}
          <mesh position={[0, 1.25, 0.1]}>
            <dodecahedronGeometry args={[0.52, 0]} />
            <meshPhysicalMaterial color={accent} emissive={accent} emissiveIntensity={0.24} roughness={0.24} />
          </mesh>
        </group>
      );
    case "integration":
      return (
        <group>
          {cell([-2.15, 0.24, -0.45], [1.25, 1.75, 1.05])}
          {cell([1.05, 0.24, -0.45], [1.45, 1.2, 1.2])}
          {cell([2.35, 0.24, -0.48], [0.72, 0.86, 0.75])}
          <mesh position={[-0.25, 1.1, -0.25]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.055, 0.055, 2.5, 10]} />
            <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.2} />
          </mesh>
          <mesh position={[-0.25, 1.1, -0.25]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.055, 0.055, 1.7, 10]} />
            <meshStandardMaterial color={secondary} emissive={secondary} emissiveIntensity={0.15} />
          </mesh>
        </group>
      );
    case "power-platform":
      return (
        <group>
          {[-2.05, 0, 2.05].map((x, index) => (
            <group key={x} position={[x, 0.24, 0.2]}>
              <FactoryBeam
                position={[0, 0.14, 0]}
                size={[1.3, 0.26, 1.15]}
                color="#18354b"
                metalness={0.58}
                roughness={0.35}
                radius={0.07}
              />
              <FactoryBeam
                position={[0, 0.7, -0.38]}
                size={[0.92, 0.78, 0.09]}
                color="#10253a"
                metalness={0.4}
                roughness={0.34}
                radius={0.045}
              />
              {[0.88, 0.7, 0.52].map((y, row) => (
                <mesh key={y} position={[0, y, -0.32]}>
                  <boxGeometry args={[0.58 - row * 0.06, 0.045, 0.025]} />
                  <meshStandardMaterial
                    color={index === 1 ? accent : secondary}
                    emissive={index === 1 ? accent : secondary}
                    emissiveIntensity={row === 0 ? 0.18 : 0.06}
                  />
                </mesh>
              ))}
              <mesh position={[0, 0.31, 0.59]}>
                <sphereGeometry args={[0.1, 8, 8]} />
                <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.2} />
              </mesh>
            </group>
          ))}
          <mesh position={[-0.1, 1.24, -0.25]} material={materials.cobalt}>
            <cylinderGeometry args={[0.58, 0.58, 0.86, 24]} />
          </mesh>
          <mesh position={[-0.1, 1.69, -0.25]}>
            <cylinderGeometry args={[0.45, 0.45, 0.08, 24]} />
            <meshPhysicalMaterial
              color={accent}
              emissive={accent}
              emissiveIntensity={0.12}
              metalness={0.15}
              roughness={0.18}
              clearcoat={1}
              clearcoatRoughness={0.08}
            />
          </mesh>
        </group>
      );
    case "invoice":
      return (
        <group>
          {[-2.15, 1.78].map((x, index) => (
            <group key={x} position={[x, 0.24, -0.42]}>
              <mesh position={[0, 0.13, 0]}>
                <boxGeometry args={[1.15, 0.22, 1.1]} />
                <meshStandardMaterial color="#233d54" metalness={0.55} roughness={0.36} />
              </mesh>
              {Array.from({ length: index === 0 ? 4 : 3 }, (_, sheet) => (
                <mesh key={sheet} position={[0, 0.26 + sheet * 0.035, 0]}>
                  <boxGeometry args={[0.78, 0.018, 0.74]} />
                  <meshStandardMaterial color={sheet % 2 ? "#c3d2de" : "#e4edf4"} roughness={0.62} />
                </mesh>
              ))}
              <mesh position={[0.18, 0.35, 0.12]}>
                <boxGeometry args={[0.32, 0.014, 0.025]} />
                <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.12} />
              </mesh>
            </group>
          ))}
          <mesh position={[-0.25, 1.12, -0.28]} rotation={[0.04, -0.18, 0.08]}>
            <boxGeometry args={[0.9, 1.28, 0.09]} />
            <meshStandardMaterial color="#bdcedd" emissive={accent} emissiveIntensity={0.035} roughness={0.4} />
          </mesh>
          {[0.75, 0.95, 1.15, 1.35].map((y) => (
            <mesh key={y} position={[-0.23, y, -0.21]}>
              <boxGeometry args={[0.52, 0.025, 0.018]} />
              <meshStandardMaterial color={secondary} emissive={secondary} emissiveIntensity={0.14} />
            </mesh>
          ))}
          <mesh position={[0.95, 1.2, -0.1]}>
            <torusGeometry args={[0.56, 0.04, 8, 32]} />
            <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.24} />
          </mesh>
        </group>
      );
    case "analytics":
      return (
        <group>
          {[-1.7, -0.75, 0.2, 1.15, 2.1].map((x, index) => {
            const height = [0.72, 1.15, 0.95, 1.68, 2.12][index];
            return (
              <mesh key={x} position={[x, 0.24 + height / 2, -0.5]}>
                <boxGeometry args={[0.62, height, 0.82]} />
                <meshStandardMaterial
                  color={index === 3 ? accent : secondary}
                  emissive={index === 3 ? accent : secondary}
                  emissiveIntensity={0.12}
                  metalness={0.45}
                  roughness={0.27}
                />
              </mesh>
            );
          })}
          <mesh position={[0.2, 2.12, -0.98]}>
            <boxGeometry args={[3.55, 0.055, 0.045]} />
            <meshStandardMaterial color="#91a9bd" emissive={accent} emissiveIntensity={0.08} />
          </mesh>
        </group>
      );
    case "api":
      return (
        <group>
          {[-2.85, 2.85].map((x, index) => (
            <group key={x} position={[x, 0.24, 0.35]}>
              <mesh position={[0, 0.54, 0]}>
                <boxGeometry args={[0.62, 1.05, 0.78]} />
                <meshStandardMaterial color="#18354b" metalness={0.68} roughness={0.3} />
              </mesh>
              <mesh position={[0, 0.56, 0.41]}>
                <boxGeometry args={[0.46, 0.78, 0.035]} />
                <meshStandardMaterial color="#24465f" metalness={0.4} roughness={0.36} />
              </mesh>
              {[0.34, 0.56, 0.78].map((y, port) => (
                <mesh key={y} position={[0, y, 0.44]}>
                  <cylinderGeometry args={[0.07, 0.07, 0.035, 8]} />
                  <meshStandardMaterial
                    color={(index + port) % 2 ? secondary : accent}
                    emissive={(index + port) % 2 ? secondary : accent}
                    emissiveIntensity={0.22}
                  />
                </mesh>
              ))}
              <mesh position={[0, 1.12, 0]}>
                <boxGeometry args={[0.7, 0.08, 0.84]} />
                <meshStandardMaterial color={index ? secondary : accent} metalness={0.52} />
              </mesh>
            </group>
          ))}
          <mesh position={[-0.25, 1.28, -0.25]}>
            <dodecahedronGeometry args={[0.4, 0]} />
            <meshPhysicalMaterial color={secondary} emissive={secondary} emissiveIntensity={0.22} metalness={0.4} roughness={0.18} />
          </mesh>
          <mesh position={[-0.25, 1.28, -0.25]}>
            <torusGeometry args={[0.62, 0.035, 8, 32]} />
            <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.18} />
          </mesh>
          {[-1.85, -0.95, 0.85, 1.75].map((x) => (
            <mesh key={x} position={[x, 1.28, -0.25]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.035, 0.035, 0.68, 8]} />
              <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.16} />
            </mesh>
          ))}
        </group>
      );
    case "devops":
      return (
        <group>
          {[-2.35, -0.85, 0.65, 2.15].map((x, index) => (
            <group key={x} position={[x, 0.24, -0.35]}>
              <mesh position={[0, 0.74, 0]}>
                <boxGeometry args={[0.12, 1.45, 0.12]} />
                <meshStandardMaterial color={accent} metalness={0.58} />
              </mesh>
              <mesh position={[0, 1.43, 0]}>
                <boxGeometry args={[0.88, 0.12, 0.62]} />
                <meshStandardMaterial color={index === 3 ? secondary : accent} emissive={accent} emissiveIntensity={0.12} />
              </mesh>
              <mesh position={[0, 0.28, 0]}>
                <boxGeometry args={[0.72, 0.06, 0.56]} />
                <meshStandardMaterial color="#183149" metalness={0.62} />
              </mesh>
            </group>
          ))}
        </group>
      );
    case "backend":
      return (
        <group>
          {[-1.9, -0.65, 0.6].map((x, index) => (
            <group key={x} position={[x, 0.24, -0.45]}>
              <mesh position={[0, (1.45 + index * 0.24) / 2, 0]}>
                <boxGeometry args={[0.92, 1.45 + index * 0.24, 0.95]} />
                <meshStandardMaterial color="#10263a" metalness={0.72} roughness={0.34} />
              </mesh>
              <mesh position={[0, (1.45 + index * 0.24) / 2, 0.49]}>
                <boxGeometry args={[0.82, 1.35 + index * 0.24, 0.035]} />
                <meshStandardMaterial color="#1a3850" metalness={0.45} roughness={0.36} />
              </mesh>
              {[0.46, 0.73, 1, 1.27, 1.54].map((y, row) => (
                <group key={y}>
                  <mesh position={[-0.22, y, 0.52]}>
                    <boxGeometry args={[0.22, 0.035, 0.025]} />
                    <meshStandardMaterial color="#7892a7" metalness={0.65} />
                  </mesh>
                  {[-0.12, 0.12].map((lightX, lightIndex) => (
                    <mesh key={lightX} position={[lightX, y - 0.075, 0.53]}>
                      <sphereGeometry args={[0.025, 6, 6]} />
                      <meshStandardMaterial
                        color={(row + lightIndex + index) % 3 === 0 ? accent : secondary}
                        emissive={(row + lightIndex + index) % 3 === 0 ? accent : secondary}
                        emissiveIntensity={0.28}
                      />
                    </mesh>
                  ))}
                </group>
              ))}
            </group>
          ))}
          <mesh position={[2.05, 0.77, -0.38]}>
            <cylinderGeometry args={[0.48, 0.48, 1.05, 20]} />
            <meshStandardMaterial color="#163b4b" metalness={0.55} roughness={0.24} />
          </mesh>
          <mesh position={[2.05, 1.31, -0.38]}>
            <cylinderGeometry args={[0.48, 0.48, 0.06, 20]} />
            <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.18} />
          </mesh>
        </group>
      );
    case "ai-agent":
      return <AgentNetwork accent={accent} secondary={secondary} reducedMotion={reducedMotion} />;
  }
}

function InvoiceProcessingLine({
  accent,
  secondary,
  reducedMotion,
}: {
  accent: string;
  secondary: string;
  reducedMotion: boolean;
}) {
  const packages = useRef<Array<THREE.Group | null>>([]);
  const rollers = useRef<Array<THREE.Mesh | null>>([]);
  const scanLight = useRef<THREE.PointLight>(null);

  useFrame(({ clock }, delta) => {
    packages.current.forEach((item, index) => {
      if (!item) return;
      const progress = reducedMotion ? (index + 1) / 4 : (clock.elapsedTime * 0.09 + index / 3) % 1;
      item.position.set(-2.75 + progress * 5.5, 0.72, 1.72);
    });
    rollers.current.forEach((roller) => {
      if (roller && !reducedMotion) roller.rotation.x += delta * 2.1;
    });
    if (scanLight.current) {
      scanLight.current.intensity =
        reducedMotion ? 0.14 : 0.2 + 0.38 * (0.5 + 0.5 * Math.sin(clock.elapsedTime * 2.4));
    }
  });

  return (
    <group>
      <FactoryBeam
        position={[0, 0.4, 1.72]}
        size={[6.5, 0.2, 0.92]}
        color="#10253a"
        metalness={0.65}
        roughness={0.32}
        radius={0.06}
      />
      <FactoryBeam
        position={[0, 0.515, 1.72]}
        size={[6.3, 0.035, 0.64]}
        color="#050d17"
        metalness={0}
        roughness={0.68}
        radius={0.012}
      />
      {[-1, 1].map((side) => (
        <FactoryBeam
          key={side}
          position={[0, 0.59, 1.72 + side * 0.43]}
          size={[6.4, 0.16, 0.055]}
          color="#6d879c"
          metalness={0.62}
          roughness={0.3}
          radius={0.025}
        />
      ))}
      {Array.from({ length: 13 }, (_, index) => (
        <mesh
          key={index}
          ref={(node) => {
            rollers.current[index] = node;
          }}
          position={[-2.9 + index * 0.48, 0.52, 1.72]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <cylinderGeometry args={[0.055, 0.055, 0.78, 10]} />
          <meshStandardMaterial color="#69849a" metalness={0.62} roughness={0.28} />
        </mesh>
      ))}
      {[-1, 1].map((side) => (
        <FactoryBeam
          key={`scan-post-${side}`}
          position={[0, 1.18, 1.72 + side * 0.49]}
          size={[0.11, 1.13, 0.11]}
          color="#a2b7c8"
          metalness={0.64}
          roughness={0.28}
          radius={0.025}
        />
      ))}
      <FactoryBeam
        position={[0, 1.73, 1.72]}
        size={[0.12, 0.12, 1.08]}
        color={secondary}
        emissiveIntensity={0.12}
        metalness={0.68}
        roughness={0.28}
        radius={0.025}
      />
      <pointLight ref={scanLight} position={[0, 1.34, 1.72]} color={accent} intensity={0.2} distance={2.2} />
      {Array.from({ length: 3 }, (_, index) => (
        <group
          key={index}
          ref={(node) => {
            packages.current[index] = node;
          }}
          position={[-2.75 + ((index + 1) / 4) * 5.5, 0.72, 1.72]}
        >
          <FactoryBeam
            position={[0, 0, 0]}
            size={[0.42, 0.06, 0.36]}
            color="#afc7d8"
            metalness={0.18}
            roughness={0.38}
            radius={0.02}
          />
          <FactoryBeam
            position={[0, 0.035, 0]}
            size={[0.38, 0.012, 0.31]}
            color="#e2edf5"
            metalness={0}
            roughness={0.62}
            radius={0.006}
          />
          <mesh position={[0, 0.044, 0]}>
            <boxGeometry args={[0.22, 0.006, 0.018]} />
            <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.12} />
          </mesh>
        </group>
      ))}
      <FactoryBeam
        position={[0, 0.54, 1.72]}
        size={[6.15, 0.018, 0.045]}
        color={accent}
        emissiveIntensity={0.16}
        metalness={0.35}
        radius={0.008}
      />
    </group>
  );
}

function FactoryBeam({
  position,
  size,
  color = "#718da5",
  emissiveIntensity = 0,
  metalness = 0.62,
  roughness = 0.32,
  radius = 0.035,
}: {
  position: [number, number, number];
  size: [number, number, number];
  color?: string;
  emissiveIntensity?: number;
  metalness?: number;
  roughness?: number;
  radius?: number;
}) {
  const geometry = useRoundedBox(size[0], size[1], size[2], radius, 3);

  return (
    <mesh position={position} geometry={geometry}>
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={emissiveIntensity}
        metalness={metalness}
        roughness={roughness}
      />
    </mesh>
  );
}

function FactoryFoundation({
  spec,
  materials,
  quality,
}: {
  spec: SceneSpec;
  materials: StudioMaterials;
  quality: QualitySettings;
}) {
  const plinth = useRoundedBox(7.65, 0.26, 5.25, 0.08, quality.bevelSegments);
  const deck = useRoundedBox(7.42, 0.025, 5.02, 0.035, quality.bevelSegments);

  return (
    <group>
      <mesh position={[0, 0.11, 0]} geometry={plinth} material={materials.foundation} />
      <mesh position={[0, 0.245, 0]} geometry={deck} material={materials.foundation} />
      {[-1, 1].map((side) => (
        <mesh key={side} position={[0, 0.13, side * 2.61]}>
          <boxGeometry args={[7.6, 0.045, 0.05]} />
          <meshStandardMaterial
            color={spec.accent}
            emissive={spec.accent}
            emissiveIntensity={0.14}
            metalness={0.55}
            roughness={0.28}
          />
        </mesh>
      ))}
    </group>
  );
}

function TravelingPacket({
  start,
  end,
  color,
  reducedMotion,
  phase = 0,
  size = 0.11,
}: {
  start: [number, number, number];
  end: [number, number, number];
  color: string;
  reducedMotion: boolean;
  phase?: number;
  size?: number;
}) {
  const packet = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!packet.current) return;
    const progress = reducedMotion ? phase : (clock.elapsedTime * 0.12 + phase) % 1;
    packet.current.position.set(
      start[0] + (end[0] - start[0]) * progress,
      start[1] + (end[1] - start[1]) * progress,
      start[2] + (end[2] - start[2]) * progress,
    );
  });

  return (
    <mesh ref={packet}>
      <octahedronGeometry args={[size, 0]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.32} metalness={0.35} />
    </mesh>
  );
}

function FactoryLayout({
  spec,
  reducedMotion,
}: {
  spec: SceneSpec;
  reducedMotion: boolean;
}) {
  const { accent, secondary } = spec;
  const cloudPositions: [number, number, number][] = [
    [-0.38, 2.12, -1.25],
    [0.25, 2.23, -1.25],
    [0, 2.58, -1.25],
    [0.63, 2.08, -1.25],
  ];

  switch (spec.kind) {
    case "maintenance":
      return (
        <group>
          <FactoryBeam position={[-2.35, 1.53, -0.15]} size={[0.13, 2.7, 0.13]} />
          <FactoryBeam position={[2.35, 1.53, -0.15]} size={[0.13, 2.7, 0.13]} />
          <FactoryBeam position={[0, 2.86, -0.15]} size={[4.85, 0.16, 0.2]} color={secondary} />
          <FactoryBeam position={[-0.75, 2.55, -0.15]} size={[0.12, 0.52, 0.12]} color={accent} />
          <mesh position={[0, 0.34, 0.45]}>
            <boxGeometry args={[2.05, 0.13, 1.5]} />
            <meshStandardMaterial color="#19364d" metalness={0.66} roughness={0.34} />
          </mesh>
          <TravelingPacket
            start={[-2.1, 2.57, -0.15]}
            end={[2.1, 2.57, -0.15]}
            color={accent}
            reducedMotion={reducedMotion}
          />
        </group>
      );
    case "safety":
      return (
        <group>
          <FactoryBeam position={[0, 0.31, -2.25]} size={[5.6, 0.035, 0.06]} color={accent} emissiveIntensity={0.12} />
          <FactoryBeam position={[0, 0.31, 2.25]} size={[5.6, 0.035, 0.06]} color={accent} emissiveIntensity={0.12} />
          {[-2.75, 2.75].map((x) => (
            <group key={x}>
              <FactoryBeam position={[x, 0.92, -2.2]} size={[0.09, 1.2, 0.09]} color="#e4a34d" />
              <FactoryBeam position={[x, 0.92, 2.2]} size={[0.09, 1.2, 0.09]} color="#e4a34d" />
              <mesh position={[x, 1.58, 0]}>
                <cylinderGeometry args={[0.11, 0.11, 0.12, 12]} />
                <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.55} />
              </mesh>
            </group>
          ))}
          {[-1.95, -1.35, 1.35, 1.95].map((x, index) => (
            <mesh key={x} position={[x, 0.39, 1.85]} rotation={[Math.PI / 2, 0, 0]}>
              <boxGeometry args={[0.38, 0.055, 0.055]} />
              <meshStandardMaterial color={index % 2 ? "#111e2c" : "#f1a94e"} />
            </mesh>
          ))}
          <TravelingPacket
            start={[-2.2, 1.3, 0]}
            end={[2.2, 1.3, 0]}
            color={accent}
            reducedMotion={reducedMotion}
            size={0.075}
          />
        </group>
      );
    case "marine":
      return (
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.29, -0.1]}>
            <planeGeometry args={[6.9, 4.25]} />
            <meshStandardMaterial color="#0b3852" emissive="#126083" emissiveIntensity={0.08} roughness={0.24} />
          </mesh>
          {[-3.05, 3.05].map((x) => (
            <group key={x}>
              <FactoryBeam position={[x, 1.5, -0.5]} size={[0.16, 2.4, 0.18]} color={secondary} />
              <FactoryBeam position={[x, 1.5, 1.55]} size={[0.16, 2.4, 0.18]} color={secondary} />
              <FactoryBeam position={[x, 2.7, 0.52]} size={[0.16, 0.14, 2.3]} color={accent} />
            </group>
          ))}
          <FactoryBeam position={[0, 2.72, -0.5]} size={[6.15, 0.18, 0.18]} color={secondary} />
          <FactoryBeam position={[0, 2.72, 1.55]} size={[6.15, 0.18, 0.18]} color={secondary} />
          <TravelingPacket
            start={[-2.7, 2.42, 0.5]}
            end={[2.7, 2.42, 0.5]}
            color={accent}
            reducedMotion={reducedMotion}
          />
        </group>
      );
    case "tracker":
      return (
        <group>
          <mesh position={[0, 1.66, -1.65]}>
            <boxGeometry args={[5.45, 2.1, 0.15]} />
            <meshStandardMaterial color="#10253a" metalness={0.35} roughness={0.38} />
          </mesh>
          {[-1.7, 0, 1.7].map((x, index) => (
            <group key={x}>
              <FactoryBeam position={[x, 1.69, -1.55]} size={[0.035, 1.62, 0.04]} color="#48647d" />
              <FactoryBeam
                position={[x, 2.46, -1.53]}
                size={[1.3, 0.06, 0.05]}
                color={[accent, secondary, "#8fa8bc"][index]}
                emissiveIntensity={0.18}
              />
              <FactoryBeam position={[x, 0.93, -1.53]} size={[0.92, 0.14, 0.06]} color="#29455d" />
            </group>
          ))}
          <TravelingPacket
            start={[-1.7, 1.95, -1.43]}
            end={[1.7, 1.95, -1.43]}
            color={accent}
            reducedMotion={reducedMotion}
            size={0.085}
          />
        </group>
      );
    case "workplace":
      return (
        <group>
          <FactoryBeam position={[-0.7, 0.29, 0.9]} size={[4.6, 0.035, 0.12]} color={secondary} />
          <FactoryBeam position={[0.72, 0.29, -0.95]} size={[0.12, 0.035, 3.2]} color={secondary} />
          <FactoryBeam position={[0, 2.02, -0.73]} size={[4.3, 0.11, 0.2]} color="#829bad" />
          <FactoryBeam position={[-0.95, 1.91, -0.73]} size={[0.08, 0.22, 0.08]} color={accent} />
          <FactoryBeam position={[0.95, 1.91, -0.73]} size={[0.08, 0.22, 0.08]} color={accent} />
          {[-1.75, 1.75].map((x) => (
            <mesh key={x} position={[x, 0.43, 0.93]}>
              <cylinderGeometry args={[0.22, 0.22, 0.18, 8]} />
              <meshStandardMaterial color={accent} metalness={0.35} roughness={0.48} />
            </mesh>
          ))}
          <TravelingPacket
            start={[-1.6, 0.42, 0.93]}
            end={[1.6, 0.42, 0.93]}
            color={secondary}
            reducedMotion={reducedMotion}
            phase={0.4}
            size={0.08}
          />
        </group>
      );
    case "integration":
      return (
        <group>
          {cloudPositions.map((position, index) => (
            <mesh key={index} position={position}>
              <sphereGeometry args={[index === 2 ? 0.48 : 0.38, 14, 12]} />
              <meshPhysicalMaterial
                color={index % 2 ? secondary : accent}
                transparent
                opacity={0.58}
                roughness={0.2}
                metalness={0.18}
                clearcoat={0.8}
              />
            </mesh>
          ))}
          <FactoryBeam position={[-1.1, 2.07, -1.25]} size={[1.25, 0.07, 0.07]} color={accent} emissiveIntensity={0.18} />
          <FactoryBeam position={[1.05, 2.07, -1.25]} size={[1.2, 0.07, 0.07]} color={secondary} emissiveIntensity={0.18} />
          <TravelingPacket
            start={[-2.35, 2.07, -1.25]}
            end={[2.25, 2.07, -1.25]}
            color={accent}
            reducedMotion={reducedMotion}
          />
        </group>
      );
    case "power-platform":
      return (
        <group>
          <FactoryBeam
            position={[0, 1.67, -1.55]}
            size={[4.5, 1.85, 0.14]}
            color="#10253a"
            metalness={0.42}
            roughness={0.34}
            radius={0.075}
          />
          {[-1.45, 0, 1.45].map((x, index) => (
            <group key={x}>
              <FactoryBeam
                position={[x, 1.65, -1.43]}
                size={[0.82, 0.8, 0.04]}
                color="#1a3850"
                metalness={0.25}
                roughness={0.38}
                radius={0.045}
              />
              <FactoryBeam
                position={[x, 1.94, -1.39]}
                size={[0.54, 0.045, 0.035]}
                color={index === 1 ? accent : secondary}
                emissiveIntensity={0.16}
              />
              <FactoryBeam position={[x, 1.76, -1.39]} size={[0.4, 0.025, 0.035]} color="#9ab0c2" />
              <FactoryBeam position={[x, 1.62, -1.39]} size={[0.46, 0.025, 0.035]} color="#607d94" />
            </group>
          ))}
          <TravelingPacket
            start={[-1.43, 1.33, -1.3]}
            end={[1.43, 1.33, -1.3]}
            color={accent}
            reducedMotion={reducedMotion}
            size={0.09}
          />
        </group>
      );
    case "invoice":
      return <InvoiceProcessingLine accent={accent} secondary={secondary} reducedMotion={reducedMotion} />;
    case "analytics":
      return (
        <group>
          <mesh position={[0, 0.31, -0.5]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[2.35, 0.055, 8, 64]} />
            <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.16} metalness={0.5} />
          </mesh>
          {Array.from({ length: 8 }, (_, index) => {
            const angle = (index / 8) * Math.PI * 2;
            return (
              <mesh
                key={index}
                position={[Math.cos(angle) * 2.35, 0.5, -0.5 + Math.sin(angle) * 2.35]}
              >
                <cylinderGeometry args={[0.075, 0.075, 0.48, 8]} />
                <meshStandardMaterial color={secondary} emissive={secondary} emissiveIntensity={0.12} />
              </mesh>
            );
          })}
          <TravelingPacket
            start={[-2.35, 0.57, -0.5]}
            end={[2.35, 0.57, -0.5]}
            color={accent}
            reducedMotion={reducedMotion}
          />
        </group>
      );
    case "api":
      return (
        <group>
          {[-2.25, 2.25].map((x, index) => (
            <group key={x} position={[x, 1.22, -0.75]}>
              <mesh>
                <torusGeometry args={[0.86, 0.085, 10, 32]} />
                <meshStandardMaterial
                  color={index === 0 ? accent : secondary}
                  emissive={index === 0 ? accent : secondary}
                  emissiveIntensity={0.2}
                  metalness={0.62}
                />
              </mesh>
              <mesh position={[0, 0, -0.12]}>
                <cylinderGeometry args={[0.56, 0.56, 0.09, 24]} />
                <meshStandardMaterial color="#1b3850" metalness={0.55} roughness={0.3} />
              </mesh>
            </group>
          ))}
          <FactoryBeam position={[0, 1.22, -0.75]} size={[3.8, 0.055, 0.055]} color="#5f7c95" />
          <TravelingPacket
            start={[-2.2, 1.22, -0.55]}
            end={[2.2, 1.22, -0.55]}
            color={accent}
            reducedMotion={reducedMotion}
          />
        </group>
      );
    case "devops":
      return (
        <group>
          {[-2.25, -0.75, 0.75, 2.25].map((x, index) => (
            <group key={x}>
              <FactoryBeam position={[x - 0.42, 1.2, -0.8]} size={[0.08, 1.85, 0.08]} color={accent} />
              <FactoryBeam position={[x + 0.42, 1.2, -0.8]} size={[0.08, 1.85, 0.08]} color={accent} />
              <FactoryBeam
                position={[x, 2.1, -0.8]}
                size={[0.9, 0.08, 0.08]}
                color={index === 3 ? secondary : accent}
                emissiveIntensity={0.12}
              />
            </group>
          ))}
          <FactoryBeam position={[0, 0.33, 1.35]} size={[5.8, 0.09, 0.28]} color="#263f55" />
          <TravelingPacket
            start={[-2.65, 0.92, 1.2]}
            end={[2.65, 0.92, 1.2]}
            color={secondary}
            reducedMotion={reducedMotion}
          />
        </group>
      );
    case "backend":
      return (
        <group>
          <FactoryBeam position={[0, 2.28, -0.9]} size={[5.6, 0.14, 1.9]} color="#1a334a" />
          {[-2.4, -1.2, 0, 1.2, 2.4].map((x) => (
            <mesh key={x} position={[x, 2.18, -0.4]}>
              <boxGeometry args={[0.48, 0.035, 0.8]} />
              <meshStandardMaterial color={secondary} emissive={secondary} emissiveIntensity={0.12} />
            </mesh>
          ))}
          <FactoryBeam position={[0, 0.29, 1.58]} size={[6.3, 0.05, 0.08]} color={accent} emissiveIntensity={0.1} />
          <TravelingPacket
            start={[-2.15, 0.9, 0.08]}
            end={[2.15, 0.9, 0.08]}
            color={secondary}
            reducedMotion={reducedMotion}
            size={0.075}
          />
        </group>
      );
    case "ai-agent":
      return (
        <group>
          <mesh position={[0, 0.32, -0.4]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.8, 0.045, 8, 48]} />
            <meshStandardMaterial color={secondary} emissive={secondary} emissiveIntensity={0.2} />
          </mesh>
          {[-2.1, 2.1].map((x, index) => (
            <group key={x} position={[x, 0.85, -0.45]}>
              <mesh>
                <cylinderGeometry args={[0.38, 0.5, 1.15, 8]} />
                <meshStandardMaterial color="#17334b" metalness={0.58} roughness={0.32} />
              </mesh>
              <mesh position={[0, 0.61, 0]}>
                <sphereGeometry args={[0.13, 10, 8]} />
                <meshStandardMaterial color={index ? secondary : accent} emissive={index ? secondary : accent} emissiveIntensity={0.3} />
              </mesh>
            </group>
          ))}
          <TravelingPacket
            start={[-1.8, 1.65, -0.45]}
            end={[1.8, 1.65, -0.45]}
            color={accent}
            reducedMotion={reducedMotion}
          />
        </group>
      );
  }
}

function ProjectScene({
  spec,
  reducedMotion,
  quality,
}: {
  spec: SceneSpec;
  reducedMotion: boolean;
  quality: QualitySettings;
}) {
  const clock = useMemo(() => createClock(), []);
  const materials = useStudioMaterials(quality);

  return (
    <>
      <StudioEnvironment
        clock={clock}
        quality={quality}
        materials={materials}
        settleAt={0}
        caustics={PROJECT_CAUSTICS}
        causticsAppearAt={0}
      />
      <ProjectClockDriver clock={clock} reducedMotion={reducedMotion} />
      <pointLight position={[-3.4, 2.5, 1.2]} intensity={1.8} color={spec.accent} distance={7} decay={2} />
      <pointLight position={[3.2, 2.1, -0.8]} intensity={1.2} color={spec.secondary} distance={6} decay={2} />
      <OrbitCamera kind={spec.kind} reducedMotion={reducedMotion} />

      <AssemblyStage delay={0} reducedMotion={reducedMotion}>
        <FactoryFoundation spec={spec} materials={materials} quality={quality} />
      </AssemblyStage>

      <AssemblyStage delay={0.32} reducedMotion={reducedMotion}>
        <ProjectArchitecture
          spec={spec}
          reducedMotion={reducedMotion}
          materials={materials}
          quality={quality}
          clock={clock}
        />
      </AssemblyStage>
    </>
  );
}

function ProjectClockDriver({ clock, reducedMotion }: { clock: SceneClock; reducedMotion: boolean }) {
  useFrame(({ clock: frameClock }) => {
    clock.t = reducedMotion ? 3 : frameClock.elapsedTime;
    clock.reducedMotion = reducedMotion;
  });

  return null;
}

function FrameLimiter({ fps = 30 }: { fps?: number }) {
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    let raf = 0;
    let last = 0;
    const interval = 1000 / fps - 1;
    const loop = (now: number) => {
      raf = window.requestAnimationFrame(loop);
      if (now - last >= interval) {
        last = now;
        invalidate();
      }
    };
    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, [fps, invalidate]);

  return null;
}

export function ProjectFactoryScene({ project }: { project: ProjectIdentity }) {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [quality] = useState<QualitySettings>(() => detectQuality());
  const [dpr, setDpr] = useState<[number, number]>([quality.dpr[0], quality.dpr[1]]);
  const spec = PROJECT_SCENES[project.slug] ?? {
    kind: "integration" as const,
    accent: "#54dfff",
    secondary: "#71ebc1",
    label: "CONNECTED SYSTEMS",
    nodes: ["SOURCE", "MIDDLEWARE", "WORKFLOW"] as const,
    outcome: "CONNECTED ENTERPRISE",
  };

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setReducedMotion(preference.matches);
    updatePreference();
    preference.addEventListener("change", updatePreference);
    return () => preference.removeEventListener("change", updatePreference);
  }, []);

  return (
    <Canvas
      dpr={dpr}
      frameloop="demand"
      camera={{ position: [0, 4.1, 8.6], fov: 29, near: 0.1, far: 60 }}
      resize={{ scroll: false }}
      gl={{
        antialias: quality.tier === "high",
        alpha: false,
        powerPreference: quality.tier === "high" ? "high-performance" : "low-power",
        stencil: false,
      }}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.NeutralToneMapping;
        gl.toneMappingExposure = 1;
        gl.transmissionResolutionScale = quality.transmissionScale;
      }}
    >
      <PerformanceMonitor
        onDecline={() => setDpr((current) => (current[1] > 1 ? [1, 1] : current))}
        flipflops={2}
      />
      {!reducedMotion && <FrameLimiter fps={quality.fpsCap ?? 30} />}
      <ProjectScene spec={spec} reducedMotion={reducedMotion} quality={quality} />
    </Canvas>
  );
}
