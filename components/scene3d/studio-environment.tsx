"use client";

import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { STUDIO_BACKGROUND, type StudioMaterials } from "./materials";
import { easeOutCubic, segment } from "./timeline";
import type { QualitySettings, SceneClock, Vec3 } from "./types";

export interface CausticPatch {
  position: Vec3;
  size: readonly [number, number];
  rotationY?: number;
  strength: number;
}

const CAUSTIC_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const CAUSTIC_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uStrength;
  uniform vec3 uColor;
  varying vec2 vUv;
  void main() {
    vec2 c = vUv - 0.5;
    float mask = smoothstep(0.5, 0.05, length(c * vec2(1.0, 1.55)));
    float warp = sin(vUv.x * 5.0 + uTime * 0.18) * 0.35 + sin(vUv.x * 11.0 - uTime * 0.11) * 0.12;
    float band = sin((vUv.y + warp * 0.18) * 34.0) * 0.5 + 0.5;
    float streak = pow(band, 3.0);
    float fade = smoothstep(0.0, 0.25, vUv.x) * smoothstep(1.0, 0.7, vUv.x);
    float alpha = mask * fade * (0.18 + 0.82 * streak) * uStrength;
    gl_FragColor = vec4(uColor, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

function Caustics({ clock, patches, appearAt }: { clock: SceneClock; patches: CausticPatch[]; appearAt: number }) {
  const resources = useMemo(
    () => ({
      geometry: new THREE.PlaneGeometry(1, 1),
      materials: patches.map(
        (patch) =>
          new THREE.ShaderMaterial({
            vertexShader: CAUSTIC_VERTEX,
            fragmentShader: CAUSTIC_FRAGMENT,
            transparent: true,
            depthWrite: false,
            fog: false,
            uniforms: {
              uTime: { value: 0 },
              uStrength: { value: 0 },
              uColor: { value: new THREE.Color("#4fd0ee") },
            },
          }),
      ),
    }),
    [patches],
  );

  useEffect(
    () => () => {
      resources.geometry.dispose();
      resources.materials.forEach((material) => material.dispose());
    },
    [resources],
  );

  useFrame(() => {
    const reveal = easeOutCubic(segment(clock.t, appearAt, 2.2));
    resources.materials.forEach((material, index) => {
      material.uniforms.uTime.value = clock.t + index * 3.1;
      material.uniforms.uStrength.value = reveal * patches[index].strength;
    });
  });

  return (
    <>
      {patches.map((patch, index) => (
        <mesh
          key={index}
          geometry={resources.geometry}
          material={resources.materials[index]}
          position={patch.position as [number, number, number]}
          rotation={[-Math.PI / 2, 0, patch.rotationY ?? 0]}
          scale={[patch.size[0], patch.size[1], 1]}
          renderOrder={2}
        />
      ))}
    </>
  );
}


/** Elliptical soft shadow decal that grounds the assembly on the porcelain floor. */
function SoftShadow() {
  const resources = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d")!;
    const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    gradient.addColorStop(0, "rgba(25,107,164,0.3)");
    gradient.addColorStop(0.55, "rgba(25,107,164,0.12)");
    gradient.addColorStop(1, "rgba(28,43,77,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 256);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const material = new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      fog: false,
    });
    return { texture, material, geometry: new THREE.PlaneGeometry(1, 1) };
  }, []);

  useEffect(
    () => () => {
      resources.texture.dispose();
      resources.material.dispose();
      resources.geometry.dispose();
    },
    [resources],
  );

  return (
    <mesh
      geometry={resources.geometry}
      material={resources.material}
      position={[0.5, 0.004, 0]}
      rotation={[-Math.PI / 2, 0, 0]}
      scale={[30, 20, 1]}
      renderOrder={1}
    />
  );
}

interface StudioEnvironmentProps {
  clock: SceneClock;
  quality: QualitySettings;
  materials: StudioMaterials;
  /** Timeline second after which the soft shadow no longer needs to update. */
  settleAt: number;
  caustics: CausticPatch[];
  causticsAppearAt: number;
}

/**
 * Procedural photography studio: softbox environment from light cards,
 * key/rim lights, a porcelain floor that fogs into the page background,
 * soft contact shadows and cyan light patterns near the foundation.
 */
export function StudioEnvironment({
  clock,
  quality,
  caustics,
  causticsAppearAt,
}: StudioEnvironmentProps) {
  return (
    <>
      <color attach="background" args={[STUDIO_BACKGROUND]} />
      <fog attach="fog" args={[STUDIO_BACKGROUND, 40, 90]} />

      <Environment resolution={quality.envResolution} frames={1} environmentIntensity={1}>
        <color attach="background" args={["#5b7190"]} />
        {/* Large soft key from upper left */}
        <Lightformer form="rect" intensity={3.1} color="#c6dcff" position={[-9, 9, 6]} scale={[16, 10, 1]} target={[0, 0, 0]} />
        {/* Overhead diffuser */}
        <Lightformer form="rect" intensity={1.6} color="#e9f4ff" position={[0, 14, 0]} scale={[18, 12, 1]} target={[0, 0, 0]} />
        {/* Cool fill from the right */}
        <Lightformer form="rect" intensity={1.7} color="#519bff" position={[12, 4, 5]} scale={[8, 10, 1]} target={[0, 0, 0]} />
        {/* Rim strips for glass edges */}
        <Lightformer form="rect" intensity={3.8} color="#48f1db" position={[8, 5, -9]} scale={[2.2, 14, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={2.8} color="#93a9ff" position={[-10, 3, -6]} scale={[1.6, 12, 1]} target={[0, 0, 0]} />
        {/* Dark flags give clear glass its edge definition */}
        <Lightformer form="rect" intensity={1.25} color="#111d32" position={[0, 3, 12]} scale={[10, 5, 1]} target={[0, 2, 0]} />
        <Lightformer form="rect" intensity={1.15} color="#1b2b45" position={[-13, 1, -2]} scale={[3, 6, 1]} target={[0, 2, 0]} />
      </Environment>

      <directionalLight position={[-8, 12, 9]} intensity={2} color="#accbff" />
      <directionalLight position={[9, 6, -7]} intensity={1.65} color="#52ddff" />
      <hemisphereLight args={["#d9edff", "#080d1a", 0.55]} />

      <SoftShadow />

      <Caustics clock={clock} patches={caustics} appearAt={causticsAppearAt} />
    </>
  );
}
