import { useEffect, useMemo } from "react";
import * as THREE from "three";
import type { QualitySettings } from "./types";

export const STUDIO_BACKGROUND = "#07111f";

export interface StudioMaterials {
  /** Thin optical glass: foundations, platforms, bridges. */
  glassThin: THREE.MeshPhysicalMaterial;
  /** Thick optical glass: towers. */
  glassThick: THREE.MeshPhysicalMaterial;
  /** Teal-tinted glass for Power Platform and workflow modules. */
  workflowGlass: THREE.MeshPhysicalMaterial;
  serviceGlass: THREE.MeshPhysicalMaterial;
  cloudGlass: THREE.MeshPhysicalMaterial;
  analyticsGlass: THREE.MeshPhysicalMaterial;
  workplaceGlass: THREE.MeshPhysicalMaterial;
  intelligenceGlass: THREE.MeshPhysicalMaterial;
  /** Cheaper blended glass for background pieces that must show layering. */
  glassLite: THREE.MeshPhysicalMaterial;
  cobalt: THREE.MeshPhysicalMaterial;
  foundation: THREE.MeshStandardMaterial;
  workpiece: THREE.MeshBasicMaterial;
  platinum: THREE.MeshStandardMaterial;
  brushed: THREE.MeshStandardMaterial;
  channel: THREE.MeshStandardMaterial;
  floor: THREE.MeshBasicMaterial;
}

function clearGlass(thickness: number, attenuationDistance: number) {
  return new THREE.MeshPhysicalMaterial({
    color: "#d5e1ef",
    metalness: 0,
    roughness: 0.075,
    transmission: 0.88,
    ior: 1.5,
    thickness,
    attenuationColor: new THREE.Color("#a6bfdc"),
    attenuationDistance,
    specularIntensity: 1,
    envMapIntensity: 1.3,
    clearcoat: 0.55,
    clearcoatRoughness: 0.05,
  });
}

function tintedGlass(color: string, attenuationColor: string, attenuationDistance: number) {
  return new THREE.MeshPhysicalMaterial({
    color,
    metalness: 0.02,
    roughness: 0.085,
    transparent: true,
    opacity: 0.82,
    depthWrite: false,
    transmission: 0.84,
    ior: 1.48,
    thickness: 0.65,
    attenuationColor: new THREE.Color(attenuationColor),
    attenuationDistance,
    emissive: new THREE.Color(color),
    emissiveIntensity: 0.25,
    specularIntensity: 1,
    envMapIntensity: 1.25,
    clearcoat: 0.85,
    clearcoatRoughness: 0.05,
  });
}

export function createStudioMaterials(_quality: QualitySettings): StudioMaterials {
  const glassLite = new THREE.MeshPhysicalMaterial({
    color: "#bdcce1",
    metalness: 0,
    roughness: 0.08,
    ior: 1.5,
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
    envMapIntensity: 1.45,
    clearcoat: 0.9,
    clearcoatRoughness: 0.05,
    specularIntensity: 1,
  });

  const cobalt = new THREE.MeshPhysicalMaterial({
    color: "#3158db",
    metalness: 0,
    roughness: 0.055,
    transmission: 0.82,
    ior: 1.58,
    thickness: 1.8,
    attenuationColor: new THREE.Color("#1839ad"),
    attenuationDistance: 1.2,
    emissive: new THREE.Color("#244ee0"),
    emissiveIntensity: 0.04,
    envMapIntensity: 1.35,
    clearcoat: 0.9,
    clearcoatRoughness: 0.06,
    side: THREE.DoubleSide,
  });

  const platinum = new THREE.MeshStandardMaterial({
    color: "#a9b5c5",
    metalness: 1,
    roughness: 0.2,
    envMapIntensity: 1.35,
  });

  const brushed = new THREE.MeshStandardMaterial({
    color: "#8491a3",
    metalness: 1,
    roughness: 0.32,
    envMapIntensity: 1.15,
  });

  const channel = new THREE.MeshStandardMaterial({
    color: "#b4f1ed",
    metalness: 0.1,
    roughness: 0.16,
    emissive: new THREE.Color("#24b7ae"),
    emissiveIntensity: 0.14,
    envMapIntensity: 1,
  });

  const foundation = new THREE.MeshStandardMaterial({
    color: "#102039",
    metalness: 0.72,
    roughness: 0.28,
    emissive: new THREE.Color("#071321"),
    emissiveIntensity: 0.2,
    envMapIntensity: 1.15,
  });

  const workpiece = new THREE.MeshBasicMaterial({
    color: "#d8f6ff",
    toneMapped: false,
  });

  const floor = new THREE.MeshBasicMaterial({
    color: STUDIO_BACKGROUND,
    toneMapped: false,
    fog: false,
  });

  return {
    glassThin: clearGlass(0.45, 8),
    glassThick: clearGlass(1.1, 7),
    workflowGlass: tintedGlass("#35bdb2", "#0b7771", 3.2),
    serviceGlass: tintedGlass("#7394ff", "#2a4bb8", 3.5),
    cloudGlass: tintedGlass("#55b8ee", "#196caa", 3.5),
    analyticsGlass: tintedGlass("#f0b857", "#a8661c", 3.5),
    workplaceGlass: tintedGlass("#a99aef", "#6556b8", 3.5),
    intelligenceGlass: tintedGlass("#c19cff", "#6846b8", 3.4),
    glassLite,
    cobalt,
    foundation,
    workpiece,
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
