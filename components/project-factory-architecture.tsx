"use client";

import { createContext, useContext, useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { roundedPath, useRoundedBox } from "@/components/scene3d/paths";
import { Conduit } from "@/components/scene3d/conduit";
import { GlassFoundation, GlassPlatform, GlassTower } from "@/components/scene3d/glass-parts";
import type { StudioMaterials } from "@/components/scene3d/materials";
import type { QualitySettings } from "@/components/scene3d/types";
import type { SceneClock } from "@/components/scene3d/types";
import type { SceneSpec } from "./project-factory-config";

interface ProjectMaterialContextValue {
  spec: SceneSpec;
  materials: StudioMaterials;
  quality: QualitySettings;
}

const ProjectMaterialContext = createContext<ProjectMaterialContextValue | null>(null);

const PROJECT_GLASS: Record<SceneSpec["kind"], keyof StudioMaterials> = {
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

function StageBlock({
  position,
  size,
  color,
  label,
  accent,
  quality,
}: {
  position: [number, number, number];
  size: [number, number, number];
  color: string;
  label?: boolean;
  accent?: string;
  quality: QualitySettings;
}) {
  const context = useContext(ProjectMaterialContext);
  const frameMaterial = context?.materials.brushed;
  const glassMaterial = context?.materials[PROJECT_GLASS[context.spec.kind]];
  const geometry = useRoundedBox(size[0], size[1], size[2], 0.055, quality.bevelSegments);
  const frame = useMemo(
    () => ({
      post: new THREE.BoxGeometry(0.055, size[1], 0.055),
      xRail: new THREE.BoxGeometry(size[0] - 0.11, 0.055, 0.055),
      zRail: new THREE.BoxGeometry(0.055, 0.055, size[2] - 0.11),
      shelf: new THREE.BoxGeometry(size[0] - 0.14, 0.035, size[2] - 0.14),
      inset: new THREE.BoxGeometry(size[0] - 0.2, size[1] * 0.74, size[2] - 0.2),
    }),
    [size],
  );

  useEffect(
    () => () => Object.values(frame).forEach((item) => item.dispose()),
    [frame],
  );

  const halfWidth = size[0] / 2 - 0.055;
  const halfDepth = size[2] / 2 - 0.055;

  return (
    <group position={position}>
      <mesh position={[0, size[1] / 2, 0]} geometry={geometry} material={glassMaterial}>
        {glassMaterial ? null : (
          <meshPhysicalMaterial
            color={color}
            metalness={0.3}
            roughness={0.18}
            transmission={0.18}
            thickness={0.55}
            clearcoat={0.8}
            clearcoatRoughness={0.08}
          />
        )}
      </mesh>
      {[
        [-halfWidth, -halfDepth],
        [-halfWidth, halfDepth],
        [halfWidth, -halfDepth],
        [halfWidth, halfDepth],
      ].map(([x, z], index) => (
        <mesh key={`stage-post-${index}`} position={[x, size[1] / 2, z]} geometry={frame.post} material={frameMaterial} />
      ))}
      {[0.06, size[1] * 0.54, size[1] - 0.06].map((y, index) => (
        <mesh key={`stage-x-${index}`} position={[0, y, halfDepth]} geometry={frame.xRail} material={frameMaterial} />
      ))}
      {[0.06, size[1] * 0.54, size[1] - 0.06].map((y, index) => (
        <mesh key={`stage-z-${index}`} position={[halfWidth, y, 0]} geometry={frame.zRail} material={frameMaterial} />
      ))}
      {[0.28, 0.56, 0.82].map((ratio, index) => (
        <mesh
          key={`stage-shelf-${index}`}
          position={[0, size[1] * ratio, 0]}
          geometry={frame.shelf}
          material={context?.materials.platinum}
        />
      ))}
      {label && (
        <>
          <mesh position={[0, size[1] * 0.28, size[2] / 2 + 0.012]}>
            <planeGeometry args={[size[0] * 0.72, 0.06]} />
            <meshBasicMaterial color={accent ?? "#d7eaff"} toneMapped={false} />
          </mesh>
          {[-0.24, 0, 0.24].map((offset, index) => (
            <mesh key={`stage-led-${index}`} position={[offset, size[1] * 0.18, size[2] / 2 + 0.018]}>
              <boxGeometry args={[0.14, 0.018, 0.018]} />
              <meshStandardMaterial color={index === 1 ? accent ?? "#d7eaff" : "#94aabd"} emissive={accent ?? "#d7eaff"} emissiveIntensity={0.16} />
            </mesh>
          ))}
        </>
      )}
    </group>
  );
}

function FlowLine({
  start,
  end,
  color,
  reducedMotion,
}: {
  start: [number, number, number];
  end: [number, number, number];
  color: string;
  reducedMotion: boolean;
}) {
  const packet = useRef<THREE.Mesh>(null);
  const context = useContext(ProjectMaterialContext);
  const path = useMemo(
    () =>
      roundedPath(
        [
          start,
          [
            start[0] + (end[0] - start[0]) * 0.5,
            Math.max(start[1], end[1]) + 0.28,
            start[2] + (end[2] - start[2]) * 0.5,
          ],
          end,
        ],
        0.14,
      ),
    [start, end],
  );
  const tube = useMemo(() => {
    if (!context) return null;
    const length = path.getLength();
    const segments = Math.max(12, Math.round(length * context.quality.tubeSegmentsPerUnit));
    return new THREE.TubeGeometry(
      path,
      segments,
      0.035,
      context.quality.tubeRadialSegments,
      false,
    );
  }, [context, path]);

  useEffect(
    () => () => tube?.dispose(),
    [tube],
  );

  useFrame(({ clock }) => {
    if (!packet.current) return;
    const progress = reducedMotion ? 0.5 : (clock.elapsedTime * 0.16) % 1;
    packet.current.position.copy(path.getPointAt(progress));
  });

  return (
    <group>
      {tube && (
        <mesh geometry={tube} material={context?.materials.platinum} />
      )}
      <mesh position={start} scale={[1.7, 1.7, 1.7]}>
        <cylinderGeometry args={[0.058, 0.058, 0.035, 16]} />
        <meshStandardMaterial color={context?.materials ? "#91aabd" : color} metalness={0.72} roughness={0.28} />
      </mesh>
      <mesh position={end} scale={[1.7, 1.7, 1.7]}>
        <cylinderGeometry args={[0.058, 0.058, 0.035, 16]} />
        <meshStandardMaterial color={context?.materials ? "#91aabd" : color} metalness={0.72} roughness={0.28} />
      </mesh>
      <mesh ref={packet} position={start}>
        <octahedronGeometry args={[0.09, 0]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.55} />
      </mesh>
    </group>
  );
}

function DataCylinder({
  position,
  color,
  accent,
  height = 1.1,
}: {
  position: [number, number, number];
  color: string;
  accent: string;
  height?: number;
}) {
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]}>
        <cylinderGeometry args={[0.62, 0.62, height, 24]} />
        <meshPhysicalMaterial
          color={color}
          roughness={0.16}
          metalness={0.18}
          transmission={0.28}
          thickness={0.7}
          clearcoat={1}
          clearcoatRoughness={0.07}
        />
      </mesh>
      <mesh position={[0, height + 0.02, 0]}>
        <cylinderGeometry args={[0.62, 0.62, 0.09, 24]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.18} />
      </mesh>
    </group>
  );
}

function OutputCore({
  position,
  accent,
  size = 0.62,
}: {
  position: [number, number, number];
  accent: string;
  size?: number;
}) {
  return (
    <group position={position}>
      <mesh>
        <icosahedronGeometry args={[size, 1]} />
        <meshPhysicalMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={0.28}
          roughness={0.12}
          metalness={0.22}
          clearcoat={1}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[size * 1.28, 0.035, 8, 32]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.34} />
      </mesh>
    </group>
  );
}

function FactoryShell({
  spec,
  quality,
  materials,
}: {
  spec: SceneSpec;
  quality: QualitySettings;
  materials: StudioMaterials;
}) {
  const dense = quality.tier === "high";

  return (
    <group>
      {[-3.05, 3.05].map((x) => (
        <group key={x}>
          <mesh position={[x, 1.42, -1.55]}>
            <boxGeometry args={[0.13, 2.72, 0.13]} />
            <meshStandardMaterial color="#7590a5" metalness={0.72} roughness={0.25} />
          </mesh>
          <mesh position={[x, 2.76, -1.55]}>
            <boxGeometry args={[0.13, 0.13, 0.13]} />
            <meshStandardMaterial color={spec.accent} emissive={spec.accent} emissiveIntensity={0.32} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 2.74, -1.55]}>
        <boxGeometry args={[6.18, 0.12, 0.14]} />
        <meshStandardMaterial color="#91a8ba" metalness={0.68} roughness={0.26} />
      </mesh>
      <mesh position={[0, 2.74, 1.58]}>
        <boxGeometry args={[6.18, 0.045, 0.045]} />
        <meshStandardMaterial color={spec.accent} emissive={spec.accent} emissiveIntensity={0.18} />
      </mesh>
      <mesh position={[0, 1.62, -1.72]}>
        <boxGeometry args={[5.72, 2.08, 0.055]} />
        <meshStandardMaterial
          color="#11283c"
          transparent
          opacity={dense ? 0.72 : 0.82}
          metalness={0.22}
          roughness={0.2}
        />
      </mesh>
      {[-2.18, -1.09, 0, 1.09, 2.18].map((x) => (
        <mesh key={x} position={[x, 1.58, -1.66]}>
          <boxGeometry args={[0.035, 1.92, 0.025]} />
          <meshStandardMaterial color="#647d91" metalness={0.62} roughness={0.28} />
        </mesh>
      ))}
      {dense &&
        [-1.85, 1.85].map((x) => (
          <group key={x} position={[x, 0.82, 1.55]}>
            <mesh>
              <cylinderGeometry args={[0.08, 0.08, 1.2, 10]} />
              <meshStandardMaterial color={spec.secondary} emissive={spec.secondary} emissiveIntensity={0.12} />
            </mesh>
            <mesh position={[0, 0.66, 0]}>
              <sphereGeometry args={[0.14, 10, 8]} />
              <meshStandardMaterial color={spec.accent} emissive={spec.accent} emissiveIntensity={0.38} />
            </mesh>
          </group>
        ))}
      {[-2.7, -1.35, 0, 1.35, 2.7].map((x) => (
        <mesh key={x} position={[x, 0.32, -1.05]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.025, 0.025, 0.82, 8]} />
          <meshStandardMaterial color={spec.accent} emissive={spec.accent} emissiveIntensity={0.14} />
        </mesh>
      ))}
    </group>
  );
}

function ProjectStyleFrame({
  spec,
  quality,
}: {
  spec: SceneSpec;
  quality: QualitySettings;
}) {
  const { accent, secondary } = spec;

  switch (spec.kind) {
    case "maintenance":
      return (
        <group>
          {[-2.8, 2.8].map((x) => (
            <mesh key={x} position={[x, 1.25, -1]} rotation={[0, 0, x < 0 ? -0.12 : 0.12]}>
              <boxGeometry args={[0.18, 2.5, 0.18]} />
              <meshStandardMaterial color="#61788a" metalness={0.72} roughness={0.28} />
            </mesh>
          ))}
          <mesh position={[0, 2.48, -1]} rotation={[0, 0, Math.PI / 12]}>
            <boxGeometry args={[5.8, 0.16, 0.16]} />
            <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.14} metalness={0.66} />
          </mesh>
        </group>
      );
    case "safety":
      return (
        <group>
          {[-2.75, 2.75].map((x) => (
            <group key={x}>
              <mesh position={[x, 1.15, 0]}><torusGeometry args={[0.86, 0.07, 8, 28]} /><meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.22} /></mesh>
              <mesh position={[x, 0.32, 0]}><cylinderGeometry args={[0.16, 0.16, 0.5, 10]} /><meshStandardMaterial color="#7d94a4" metalness={0.68} /></mesh>
            </group>
          ))}
          <mesh position={[0, 0.38, -2]}><boxGeometry args={[5.4, 0.06, 0.06]} /><meshStandardMaterial color={secondary} emissive={secondary} emissiveIntensity={0.16} /></mesh>
        </group>
      );
    case "marine":
      return (
        <group>
          <mesh position={[0, 0.18, 0]} scale={[1.3, 0.35, 1]}>
            <cylinderGeometry args={[3.25, 2.55, 0.12, 12, 1, false, 0, Math.PI]} />
            <meshPhysicalMaterial color="#15506a" emissive="#0d3950" emissiveIntensity={0.12} roughness={0.22} metalness={0.38} />
          </mesh>
          {[-2.75, 2.75].map((x) => (
            <mesh key={x} position={[x, 1.25, 0]}><boxGeometry args={[0.12, 2.5, 0.12]} /><meshStandardMaterial color={secondary} metalness={0.65} /></mesh>
          ))}
        </group>
      );
    case "tracker":
      return (
        <group>
          <mesh position={[0, 1.45, -1.25]}><boxGeometry args={[5.4, 2.35, 0.12]} /><meshStandardMaterial color="#102941" metalness={0.35} roughness={0.42} /></mesh>
          {[-1.7, 0, 1.7].map((x) => (
            <mesh key={x} position={[x, 1.45, -1.17]}><boxGeometry args={[0.035, 1.9, 0.025]} /><meshStandardMaterial color="#7d91a4" /></mesh>
          ))}
        </group>
      );
    case "workplace":
      return (
        <group>
          {[[-2.25, 0.75], [-1.12, 1.35], [0, 1.75], [1.12, 1.35], [2.25, 0.75]].map(([x, height], index) => (
            <mesh key={x} position={[x, height / 2, -0.35]}>
              <cylinderGeometry args={[0.48, 0.48, height, 12]} />
              <meshPhysicalMaterial color={index === 2 ? accent : secondary} roughness={0.24} transmission={0.12} />
            </mesh>
          ))}
          <mesh position={[0, 0.28, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[2.5, 0.055, 8, 64]} /><meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.18} /></mesh>
        </group>
      );
    case "integration":
      return (
        <group>
          {[-2.25, 2.25].map((x) => (
            <mesh key={x} position={[x, 1.05, -0.2]} scale={[1.2, 0.9, 0.8]}>
              <dodecahedronGeometry args={[0.75, 0]} />
              <meshPhysicalMaterial color={x < 0 ? accent : secondary} transparent opacity={0.58} roughness={0.22} />
            </mesh>
          ))}
        </group>
      );
    case "power-platform":
      return (
        <group>
          {[-2.35, -0.78, 0.78, 2.35].map((x, index) => (
            <mesh key={x} position={[x, 0.75 + (index % 2) * 0.32, -1.1]}>
              <boxGeometry args={[1.12, 1.35 + (index % 2) * 0.48, 0.12]} />
              <meshStandardMaterial color={index === 1 ? accent : "#102941"} metalness={0.42} roughness={0.32} />
            </mesh>
          ))}
        </group>
      );
    case "invoice":
      return (
        <group>
          {[-2.8, 2.8].map((x) => (
            <mesh key={x} position={[x, 1.25, 1.15]}><boxGeometry args={[0.16, 2.5, 0.16]} /><meshStandardMaterial color="#7892a5" metalness={0.7} roughness={0.28} /></mesh>
          ))}
          <mesh position={[0, 2.48, 1.15]}><boxGeometry args={[5.76, 0.16, 0.16]} /><meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.16} /></mesh>
          <mesh position={[0, 0.52, 1.18]}><boxGeometry args={[5.7, 0.12, 0.5]} /><meshStandardMaterial color="#17354a" metalness={0.64} roughness={0.32} /></mesh>
        </group>
      );
    case "analytics":
      return (
        <group>
          <mesh position={[0, 0.42, -0.4]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[2.55, 0.075, 8, quality.tier === "high" ? 64 : 40]} />
            <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.2} metalness={0.62} />
          </mesh>
          {[0, 1, 2, 3, 4].map((index) => (
            <mesh key={index} position={[Math.cos(index * 1.256) * 2.55, 0.58, -0.4 + Math.sin(index * 1.256) * 2.55]}>
              <cylinderGeometry args={[0.09, 0.09, 0.55, 8]} />
              <meshStandardMaterial color={index === 3 ? accent : secondary} emissive={index === 3 ? accent : secondary} emissiveIntensity={0.18} />
            </mesh>
          ))}
        </group>
      );
    case "api":
      return (
        <group>
          {[-2.55, 2.55].map((x) => (
            <mesh key={x} position={[x, 1.05, -0.25]}><torusGeometry args={[0.82, 0.1, 8, 32]} /><meshStandardMaterial color={x < 0 ? accent : secondary} emissive={x < 0 ? accent : secondary} emissiveIntensity={0.22} /></mesh>
          ))}
        </group>
      );
    case "devops":
      return (
        <group>
          {[-2.7, -1.35, 0, 1.35, 2.7].map((x, index) => (
            <mesh key={x} position={[x, 1.35, -0.35]} rotation={[0, 0, Math.PI / 2]}>
              <torusGeometry args={[0.38, 0.06, 8, 24]} />
              <meshStandardMaterial color={index === 4 ? secondary : accent} emissive={index === 4 ? secondary : accent} emissiveIntensity={0.18} />
            </mesh>
          ))}
        </group>
      );
    case "backend":
      return (
        <group>
          {[-2.45, -1.65, -0.85, 0.85, 1.65, 2.45].map((x) => (
            <mesh key={x} position={[x, 1.15, -1.2]}>
              <boxGeometry args={[0.52, 2.15, 0.18]} />
              <meshStandardMaterial color="#18344a" metalness={0.58} roughness={0.32} />
            </mesh>
          ))}
        </group>
      );
    case "ai-agent":
      return (
        <group>
          <mesh position={[0, 1.25, -0.2]}><icosahedronGeometry args={[1.15, quality.tier === "high" ? 2 : 1]} /><meshPhysicalMaterial color={accent} emissive={accent} emissiveIntensity={0.26} roughness={0.14} metalness={0.26} /></mesh>
          {[-1.15, 1.15].map((x) => (
            <mesh key={x} position={[x, 1.25, -0.2]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.25, 0.055, 8, 48]} /><meshStandardMaterial color={x < 0 ? secondary : accent} emissive={x < 0 ? secondary : accent} emissiveIntensity={0.24} /></mesh>
          ))}
        </group>
      );
  }
}

function HeroGradeCore({
  spec,
  clock,
  materials,
  quality,
}: {
  spec: SceneSpec;
  clock: SceneClock;
  materials: StudioMaterials;
  quality: QualitySettings;
}) {
  const glass = PROJECT_GLASS[spec.kind];
  const core = materials[glass];
  const towerCount = spec.kind === "power-platform" || spec.kind === "devops" ? 3 : spec.kind === "backend" ? 4 : 1;
  const positions =
    spec.kind === "power-platform"
      ? ([-1.25, 0, 1.25] as const)
      : spec.kind === "devops"
        ? ([-1.8, -0.6, 0.6, 1.8] as const)
        : spec.kind === "backend"
          ? ([-1.65, -0.55, 0.55, 1.65] as const)
          : ([0] as const);

  return (
    <group>
      <GlassFoundation
        position={[0, 0.16, 0]}
        size={[6.55, 0.16, 4.55]}
        material={materials.glassThin}
        segments={quality.bevelSegments}
      />
      <GlassPlatform
        position={[0, 0.34, -0.05]}
        size={[6.15, 0.12, 4.15]}
        material={materials.glassLite}
        segments={quality.bevelSegments}
      />
      {positions.map((x, index) => (
        <GlassTower
          key={x}
          clock={clock}
          base={[x, 0.42, -0.18]}
          size={[
            towerCount > 1 ? 0.88 : 1.28,
            towerCount > 1 ? 1.35 + (index % 2) * 0.32 : 1.82,
            towerCount > 1 ? 0.92 : 1.18,
          ]}
          material={index === 1 ? materials.cobalt : core}
          frameMaterial={materials.brushed}
          grow={{ from: 0.02, start: 0.2 + index * 0.18, duration: 1.1 }}
          segments={quality.bevelSegments}
        />
      ))}
      {spec.kind === "api" || spec.kind === "integration" ? (
        <mesh position={[0, 1.42, -0.18]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.58, 0.075, quality.tubeRadialSegments, quality.tier === "high" ? 36 : 24]} />
          <meshStandardMaterial color={spec.accent} emissive={spec.accent} emissiveIntensity={0.3} metalness={0.62} />
        </mesh>
      ) : null}
      {spec.kind === "ai-agent" ? (
        <mesh position={[0, 1.52, -0.18]}>
          <icosahedronGeometry args={[0.62, quality.tier === "high" ? 2 : 1]} />
          <meshPhysicalMaterial color={spec.accent} emissive={spec.accent} emissiveIntensity={0.38} roughness={0.12} metalness={0.22} clearcoat={1} />
        </mesh>
      ) : null}
      {spec.kind === "analytics" ? (
        <mesh position={[0, 0.48, -0.18]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.05, 0.055, 8, quality.tier === "high" ? 48 : 32]} />
          <meshStandardMaterial color={spec.accent} emissive={spec.accent} emissiveIntensity={0.24} metalness={0.58} />
        </mesh>
      ) : null}
    </group>
  );
}

export function ProjectArchitecture({
  spec,
  reducedMotion,
  materials,
  quality,
  clock,
}: {
  spec: SceneSpec;
  reducedMotion: boolean;
  materials: StudioMaterials;
  quality: QualitySettings;
  clock: SceneClock;
}) {
  const { accent, secondary } = spec;
  const layout = (() => {
    switch (spec.kind) {
    case "maintenance":
      return (
        <group>
          <StageBlock position={[-2.45, 0.65, 0]} size={[1.15, 0.85, 1]} color="#1a3a50" label accent={accent} quality={quality} />
          <StageBlock position={[0, 0.65, 0]} size={[1.35, 1.05, 1.2]} color="#17354a" label accent={secondary} quality={quality} />
          <StageBlock position={[2.45, 0.65, 0]} size={[1.15, 0.85, 1]} color="#1a3a50" label accent={accent} quality={quality} />
          <mesh position={[0, 1.28, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.58, 0.12, 10, 28]} />
            <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.18} metalness={0.65} />
          </mesh>
          <FlowLine start={[-1.85, 0.72, 0]} end={[-0.72, 0.72, 0]} color={accent} reducedMotion={reducedMotion} />
          <FlowLine start={[0.72, 0.72, 0]} end={[1.85, 0.72, 0]} color={secondary} reducedMotion={reducedMotion} />
        </group>
      );

    case "safety":
      return (
        <group>
          <StageBlock position={[-2.55, 0.72, 0]} size={[1.05, 1.35, 0.82]} color="#243b4a" label accent={secondary} quality={quality} />
          <mesh position={[0, 1.05, -0.05]} scale={[1.25, 1.25, 0.25]}>
            <icosahedronGeometry args={[1, 1]} />
            <meshPhysicalMaterial color={accent} transparent opacity={0.42} emissive={accent} emissiveIntensity={0.22} roughness={0.16} />
          </mesh>
          <StageBlock position={[2.55, 0.72, 0]} size={[1.05, 1.35, 0.82]} color="#243b4a" label accent={accent} quality={quality} />
          <FlowLine start={[-1.95, 0.75, 0]} end={[-0.75, 0.75, 0]} color={secondary} reducedMotion={reducedMotion} />
          <FlowLine start={[0.75, 0.75, 0]} end={[1.95, 0.75, 0]} color={accent} reducedMotion={reducedMotion} />
        </group>
      );

    case "marine":
      return (
        <group>
          <mesh position={[0, 0.78, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1.15, 1]}>
            <coneGeometry args={[0.72, 3.2, 7]} />
            <meshPhysicalMaterial color="#1d5568" roughness={0.22} metalness={0.52} clearcoat={0.8} />
          </mesh>
          {[-2.45, 2.45].map((x) => (
            <StageBlock key={x} position={[x, 0.62, 0]} size={[1.15, 0.82, 1.15]} color="#17384a" label accent={x < 0 ? accent : secondary} quality={quality} />
          ))}
          <FlowLine start={[-1.85, 0.7, 0]} end={[-0.72, 0.7, 0]} color={accent} reducedMotion={reducedMotion} />
          <FlowLine start={[0.72, 0.7, 0]} end={[1.85, 0.7, 0]} color={secondary} reducedMotion={reducedMotion} />
        </group>
      );

    case "tracker":
      return (
        <group>
          {[-2.25, 0, 2.25].map((x, index) => (
            <group key={x}>
              <StageBlock position={[x, 0.58 + index * 0.12, 0]} size={[1.35, 0.72 + index * 0.18, 1]} color={index === 1 ? "#27344f" : "#17334a"} label accent={index === 1 ? accent : secondary} quality={quality} />
              {[-0.22, 0.05, 0.32].map((offset, row) => (
                <mesh key={offset} position={[x - 0.32 + row * 0.32, 0.78 + index * 0.12, 0.52]}>
                  <boxGeometry args={[0.22, 0.055, 0.025]} />
                  <meshStandardMaterial color={row === 1 ? accent : secondary} emissive={row === 1 ? accent : secondary} emissiveIntensity={0.18} />
                </mesh>
              ))}
            </group>
          ))}
          <FlowLine start={[-1.55, 0.62, 0.55]} end={[-0.7, 0.62, 0.55]} color={secondary} reducedMotion={reducedMotion} />
          <FlowLine start={[0.7, 0.62, 0.55]} end={[1.55, 0.62, 0.55]} color={accent} reducedMotion={reducedMotion} />
        </group>
      );

    case "workplace":
      return (
        <group>
          {[-2.35, -1.18, 0, 1.18, 2.35].map((x, index) => (
            <StageBlock
              key={x}
              position={[x, index === 2 ? 1.05 : 0.72, index % 2 ? -0.2 : 0.15]}
              size={[0.82, index === 2 ? 1.55 : 1.05, 0.78]}
              color={index === 2 ? "#3d4e86" : "#1c3a50"}
              label
              accent={index === 2 ? accent : secondary}
              quality={quality}
            />
          ))}
          <OutputCore position={[0, 1.9, 0]} accent={accent} size={0.38} />
          {[-2.35, -1.18, 1.18, 2.35].map((x) => (
            <FlowLine key={x} start={[0, 1.25, 0]} end={[x, 0.9, 0.05]} color={secondary} reducedMotion={reducedMotion} />
          ))}
        </group>
      );

    case "integration":
      return (
        <group>
          {[-2.45, 2.45].map((x, index) => (
            <StageBlock key={x} position={[x, 0.8, 0]} size={[1.35, 1.25, 1.2]} color="#18374d" label accent={index ? secondary : accent} quality={quality} />
          ))}
          <OutputCore position={[0, 1.1, 0]} accent={accent} size={0.82} />
          <FlowLine start={[-1.75, 0.95, 0]} end={[-0.82, 0.95, 0]} color={accent} reducedMotion={reducedMotion} />
          <FlowLine start={[0.82, 0.95, 0]} end={[1.75, 0.95, 0]} color={secondary} reducedMotion={reducedMotion} />
        </group>
      );

    case "power-platform":
      return (
        <group>
          <StageBlock position={[-2.45, 0.72, 0.15]} size={[1.25, 1.18, 1.12]} color="#1b3a50" label accent={accent} quality={quality} />
          {[-0.75, 0.75].map((x, index) => (
            <group key={x}>
              <StageBlock position={[x, 1.06, -0.05]} size={[1.25, 1.72, 1.02]} color="#244c68" label accent={index ? accent : secondary} quality={quality} />
              {[-0.28, 0, 0.28].map((row, line) => (
                <mesh key={row} position={[x - 0.28 + line * 0.28, 1.42, 0.48]}>
                  <boxGeometry args={[0.22, 0.055, 0.025]} />
                  <meshStandardMaterial color={line === 1 ? accent : secondary} emissive={line === 1 ? accent : secondary} emissiveIntensity={0.2} />
                </mesh>
              ))}
            </group>
          ))}
          <DataCylinder position={[2.45, 0.12, 0.15]} color="#315db0" accent={accent} height={1.45} />
          <mesh position={[-0.75, 1.94, -0.05]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.34, 0.045, 8, 24]} />
            <meshStandardMaterial color={secondary} emissive={secondary} emissiveIntensity={0.28} />
          </mesh>
          <FlowLine start={[-1.82, 0.72, 0.15]} end={[-1.38, 0.72, 0.15]} color={accent} reducedMotion={reducedMotion} />
          <FlowLine start={[1.38, 0.72, 0.15]} end={[1.82, 0.72, 0.15]} color={secondary} reducedMotion={reducedMotion} />
          <FlowLine start={[-0.75, 1.92, 0.15]} end={[0.75, 1.92, 0.15]} color={accent} reducedMotion={reducedMotion} />
        </group>
      );

    case "invoice":
      return (
        <group>
          <StageBlock position={[-2.55, 0.62, 0]} size={[1.15, 0.9, 1]} color="#1c3a50" label accent={secondary} quality={quality} />
          {[-1.95, 1.95].map((x) => (
            Array.from({ length: quality.tier === "high" ? 4 : 3 }).map((_, sheet) => (
              <mesh key={`${x}-${sheet}`} position={[x, 0.43 + sheet * 0.09, 0.2]} rotation={[0, x > 0 ? -0.12 : 0.12, 0]}>
                <boxGeometry args={[0.78, 0.028, 0.62]} />
                <meshPhysicalMaterial color={sheet % 2 ? "#b3c6d6" : "#dce8ef"} roughness={0.44} />
              </mesh>
            ))
          ))}
          {[-1.45, 1.45].map((x) => (
            <group key={x}>
              <mesh position={[x, 1.35, -0.05]}>
                <boxGeometry args={[0.12, 1.45, 0.12]} />
                <meshStandardMaterial color="#93aabc" metalness={0.72} roughness={0.28} />
              </mesh>
              <mesh position={[x, 2.02, -0.05]}>
                <boxGeometry args={[0.78, 0.12, 0.12]} />
                <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.18} />
              </mesh>
            </group>
          ))}
          <StageBlock position={[0, 1.05, -0.25]} size={[1.15, 1.72, 1]} color="#315a73" label accent={accent} quality={quality} />
          <mesh position={[0, 1.05, 0.28]} rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[0.5, 0.055, 8, 32]} />
            <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.28} />
          </mesh>
          <StageBlock position={[2.55, 0.62, 0]} size={[1.15, 0.9, 1]} color="#1c3a50" label accent={secondary} quality={quality} />
          <mesh position={[0, 0.64, 1.18]} rotation={[0, 0, Math.PI / 2]}>
            <boxGeometry args={[0.08, 4.1, 0.08]} />
            <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.16} metalness={0.5} />
          </mesh>
          <FlowLine start={[-1.95, 0.7, 0]} end={[-0.62, 0.7, 0]} color={accent} reducedMotion={reducedMotion} />
          <FlowLine start={[0.62, 0.7, 0]} end={[1.95, 0.7, 0]} color={secondary} reducedMotion={reducedMotion} />
          <FlowLine start={[0, 1.72, 0.2]} end={[2.08, 0.72, 0.8]} color={accent} reducedMotion={reducedMotion} />
        </group>
      );

    case "analytics":
      return (
        <group>
          <StageBlock position={[-2.45, 0.75, 0]} size={[1.25, 1.1, 1]} color="#17374c" label accent={accent} quality={quality} />
          <DataCylinder position={[0, 0.05, 0]} color="#2b5e88" accent={secondary} height={1.25} />
          {[-1.15, -0.75, -0.35, 0.05, 0.45].map((x, index) => (
            <mesh key={x} position={[x + 1.55, 0.35 + [0.35, 0.55, 0.45, 0.85, 1.15][index] / 2, 0]}>
              <boxGeometry args={[0.28, [0.35, 0.55, 0.45, 0.85, 1.15][index], 0.65]} />
              <meshStandardMaterial color={index === 4 ? accent : secondary} emissive={index === 4 ? accent : secondary} emissiveIntensity={0.12} />
            </mesh>
          ))}
          <FlowLine start={[-1.8, 0.75, 0]} end={[-0.65, 0.75, 0]} color={accent} reducedMotion={reducedMotion} />
        </group>
      );

    case "api":
      return (
        <group>
          {[-2.55, 2.55].map((x, index) => (
            <group key={x}>
              <StageBlock position={[x, 0.72, 0]} size={[1.25, 1.25, 1.12]} color="#18384b" label accent={index ? secondary : accent} quality={quality} />
              {[-0.28, 0, 0.28].map((port, portIndex) => (
                <mesh key={port} position={[x - index * 0.12 + port, 0.82, 0.58]}>
                  <cylinderGeometry args={[0.055, 0.055, 0.025, 8]} />
                  <meshStandardMaterial color={portIndex === 1 ? accent : secondary} emissive={portIndex === 1 ? accent : secondary} emissiveIntensity={0.32} />
                </mesh>
              ))}
            </group>
          ))}
          <mesh position={[0, 1.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.86, 0.12, quality.tier === "high" ? 12 : 8, 36]} />
            <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.22} metalness={0.62} />
          </mesh>
          <mesh position={[0, 1.05, 0]}>
            <cylinderGeometry args={[0.54, 0.54, 0.12, 24]} />
            <meshStandardMaterial color="#1b4057" metalness={0.58} roughness={0.28} />
          </mesh>
          {[-0.95, 0.95].map((x) => (
            <mesh key={x} position={[x, 1.62, -0.05]} rotation={[0, 0, Math.PI / 2]}>
              <boxGeometry args={[0.08, 0.92, 0.08]} />
              <meshStandardMaterial color={secondary} emissive={secondary} emissiveIntensity={0.16} />
            </mesh>
          ))}
          <FlowLine start={[-1.9, 0.78, 0]} end={[-0.86, 0.78, 0]} color={accent} reducedMotion={reducedMotion} />
          <FlowLine start={[0.86, 0.78, 0]} end={[1.9, 0.78, 0]} color={secondary} reducedMotion={reducedMotion} />
          <FlowLine start={[0, 1.7, 0]} end={[0, 0.78, 0.02]} color={accent} reducedMotion={reducedMotion} />
        </group>
      );

    case "devops":
      return (
        <group>
          {[-2.45, -1.22, 0, 1.22, 2.45].map((x, index) => (
            <group key={x}>
              <StageBlock position={[x, 0.68 + (index % 2) * 0.16, 0]} size={[0.82, 1.1 + (index % 2) * 0.24, 0.86]} color={index === 4 ? "#3a4f69" : "#18364a"} label accent={index === 4 ? secondary : accent} quality={quality} />
              {index < 4 && (
                <mesh position={[x + 0.62, 0.68, 0]}>
                  <boxGeometry args={[0.38, 0.07, 0.07]} />
                  <meshStandardMaterial color={index === 3 ? secondary : accent} emissive={index === 3 ? secondary : accent} emissiveIntensity={0.22} />
                </mesh>
              )}
              {quality.tier === "high" && [-0.22, 0.22].map((light) => (
                <mesh key={light} position={[x + light, 0.95 + (index % 2) * 0.16, 0.45]}>
                  <sphereGeometry args={[0.045, 8, 6]} />
                  <meshStandardMaterial color={index === 4 ? secondary : accent} emissive={index === 4 ? secondary : accent} emissiveIntensity={0.42} />
                </mesh>
              ))}
            </group>
          ))}
          <FlowLine start={[-2.85, 0.5, 0]} end={[2.85, 0.5, 0]} color={secondary} reducedMotion={reducedMotion} />
          {[-1.22, 1.22].map((x) => (
            <mesh key={x} position={[x, 1.74, -0.05]} rotation={[0, 0, Math.PI / 2]}>
              <torusGeometry args={[0.3, 0.05, 8, 24]} />
              <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.24} />
            </mesh>
          ))}
        </group>
      );

    case "backend":
      return (
        <group>
          <StageBlock position={[-2.35, 0.75, 0]} size={[1.25, 1.15, 1]} color="#1b3a50" label accent={accent} quality={quality} />
          {[-0.55, 0, 0.55].map((y, index) => (
            <StageBlock key={y} position={[0, 0.42 + y, 0]} size={[1.55, 0.42, 1.05]} color={index === 1 ? "#345276" : "#1d4055"} label={index === 1} accent={accent} quality={quality} />
          ))}
          <DataCylinder position={[2.35, 0.08, 0]} color="#223e57" accent={secondary} height={1.35} />
          <FlowLine start={[-1.7, 0.75, 0]} end={[-0.82, 0.75, 0]} color={accent} reducedMotion={reducedMotion} />
          <FlowLine start={[0.82, 0.75, 0]} end={[1.72, 0.75, 0]} color={secondary} reducedMotion={reducedMotion} />
        </group>
      );

    case "ai-agent":
      return (
        <group>
          <StageBlock position={[-2.35, 0.72, 0]} size={[1.15, 1.15, 1]} color="#1c3b50" label accent={accent} quality={quality} />
          {[-1.45, -0.95, -0.45, 0.45, 0.95, 1.45].map((x, index) => (
            <mesh key={x} position={[x, 0.48, 0.72]} rotation={[0, 0, Math.PI / 2]}>
              <torusGeometry args={[0.16 + (index % 2) * 0.08, 0.025, 6, 18]} />
              <meshStandardMaterial color={index % 2 ? accent : secondary} emissive={index % 2 ? accent : secondary} emissiveIntensity={0.22} />
            </mesh>
          ))}
          <OutputCore position={[0, 1.28, 0]} accent={accent} size={0.82} />
          <mesh position={[0, 1.28, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.18, 0.035, 8, 48]} />
            <meshStandardMaterial color={secondary} emissive={secondary} emissiveIntensity={0.3} />
          </mesh>
          <StageBlock position={[2.35, 0.72, 0]} size={[1.15, 1.15, 1]} color="#1c3b50" label accent={secondary} quality={quality} />
          {[-1, 1].map((side) => (
            <mesh key={side} position={[side * 0.95, 1.28, 0]} rotation={[0, 0, Math.PI / 2]}>
              <torusGeometry args={[0.42, 0.055, 8, 28]} />
              <meshStandardMaterial color={side < 0 ? secondary : accent} emissive={side < 0 ? secondary : accent} emissiveIntensity={0.24} />
            </mesh>
          ))}
          <FlowLine start={[-1.72, 0.75, 0]} end={[-0.82, 0.75, 0]} color={accent} reducedMotion={reducedMotion} />
          <FlowLine start={[0.82, 0.75, 0]} end={[1.72, 0.75, 0]} color={secondary} reducedMotion={reducedMotion} />
          <FlowLine start={[-1.72, 1.35, 0.1]} end={[1.72, 1.35, 0.1]} color={accent} reducedMotion={reducedMotion} />
        </group>
      );
    }
  })();

  return (
    <ProjectMaterialContext.Provider value={{ spec, materials, quality }}>
      <group>
        <ProjectStyleFrame spec={spec} quality={quality} />
        <HeroGradeCore spec={spec} clock={clock} materials={materials} quality={quality} />
        <Conduit
          clock={clock}
          path={roundedPath(
            [
              [-2.85, 0.72, 1.25],
              [-1.35, 1.12, 1.25],
              [0, 0.72, 1.25],
              [1.35, 1.12, 1.25],
              [2.85, 0.72, 1.25],
            ],
            0.18,
          )}
          materials={materials}
          quality={quality}
          start={0.4}
          duration={1.8}
          radius={0.038}
          variant="channel"
        />
        <group position={[0, 0.28, 0]}>{layout}</group>
      </group>
    </ProjectMaterialContext.Provider>
  );
}
