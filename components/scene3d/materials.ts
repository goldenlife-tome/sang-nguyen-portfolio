import { useEffect, useMemo } from "react";
import * as THREE from "three";
import type { QualitySettings } from "./types";

export const STUDIO_BACKGROUND = "#faf9f6";

export interface StudioMaterials {
  /** Thin optical glass: foundations, platforms, bridges. */
  glassThin: THREE.MeshPhysicalMaterial;
  /** Thick optical glass: towers. */
  glassThick: THREE.MeshPhysicalMaterial;
  /** Cheaper blended glass for background pieces that must show layering. */
  glassLite: THREE.MeshPhysicalMaterial;
  cobalt: THREE.MeshPhysicalMaterial;
  platinum: THREE.MeshStandardMaterial;
  brushed: THREE.MeshStandardMaterial;
  channel: THREE.MeshStandardMaterial;
  floor: THREE.MeshBasicMaterial;
}

function clearGlass(thickness: number, attenuationDistance: number) {
  return new THREE.MeshPhysicalMaterial({
    color: "#ffffff",
    metalness: 0,
    roughness: 0.02,
    transmission: 1,
    ior: 1.5,
    thickness,
    attenuationColor: new THREE.Color("#dff4fa"),
    attenuationDistance,
    specularIntensity: 1,
    envMapIntensity: 1.6,
    clearcoat: 0.3,
    clearcoatRoughness: 0.03,
  });
}

export function createStudioMaterials(_quality: QualitySettings): StudioMaterials {
  const glassLite = new THREE.MeshPhysicalMaterial({
    color: "#eaf6fb",
    metalness: 0,
    roughness: 0.04,
    ior: 1.5,
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
    envMapIntensity: 1.8,
    clearcoat: 1,
    clearcoatRoughness: 0.02,
    specularIntensity: 1,
  });

  const cobalt = new THREE.MeshPhysicalMaterial({
    color: "#2a52ff",
    metalness: 0,
    roughness: 0.04,
    transmission: 0.94,
    ior: 1.58,
    thickness: 2.4,
    attenuationColor: new THREE.Color("#0b2bd6"),
    attenuationDistance: 0.9,
    emissive: new THREE.Color("#1a3dff"),
    emissiveIntensity: 0.04,
    envMapIntensity: 1.5,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    side: THREE.DoubleSide,
  });

  const platinum = new THREE.MeshStandardMaterial({
    color: "#e4e8ee",
    metalness: 1,
    roughness: 0.12,
    envMapIntensity: 1.5,
  });

  const brushed = new THREE.MeshStandardMaterial({
    color: "#b4bac6",
    metalness: 1,
    roughness: 0.38,
    envMapIntensity: 1.2,
  });

  const channel = new THREE.MeshStandardMaterial({
    color: "#d8f7ff",
    metalness: 0.1,
    roughness: 0.18,
    emissive: new THREE.Color("#49dfff"),
    emissiveIntensity: 0.05,
    envMapIntensity: 1,
  });

  const floor = new THREE.MeshBasicMaterial({
    color: STUDIO_BACKGROUND,
    toneMapped: false,
    fog: false,
  });

  return {
    glassThin: clearGlass(0.45, 8),
    glassThick: clearGlass(1.1, 7),
    glassLite,
    cobalt,
    platinum,
    brushed,
    channel,
    floor,
  };
}

export function useStudioMaterials(quality: QualitySettings): StudioMaterials {
  const materials = useMemo(() => createStudioMaterials(quality), [quality]);
  useEffect(
    () => () => {
      Object.values(materials).forEach((material) => material.dispose());
    },
    [materials],
  );
  return materials;
}
