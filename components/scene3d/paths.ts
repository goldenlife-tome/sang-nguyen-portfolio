import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { Vec3 } from "./types";

/** Polyline with rounded right-angle bends, built from real curve segments. */
export function roundedPath(points: readonly Vec3[], radius: number): THREE.CurvePath<THREE.Vector3> {
  const path = new THREE.CurvePath<THREE.Vector3>();
  const pts = points.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
  let cursor = pts[0].clone();

  for (let i = 1; i < pts.length - 1; i++) {
    const prev = pts[i - 1];
    const corner = pts[i];
    const next = pts[i + 1];
    const dirIn = corner.clone().sub(prev);
    const lenIn = dirIn.length();
    dirIn.normalize();
    const dirOut = next.clone().sub(corner);
    const lenOut = dirOut.length();
    dirOut.normalize();

    const r = Math.min(radius, lenIn / 2, lenOut / 2);
    const start = corner.clone().addScaledVector(dirIn, -r);
    const end = corner.clone().addScaledVector(dirOut, r);

    if (cursor.distanceTo(start) > 1e-6) path.add(new THREE.LineCurve3(cursor.clone(), start));
    path.add(new THREE.QuadraticBezierCurve3(start, corner.clone(), end));
    cursor = end;
  }

  path.add(new THREE.LineCurve3(cursor.clone(), pts[pts.length - 1].clone()));
  return path;
}

/** Beveled box geometry that is disposed with the component. */
export function useRoundedBox(
  width: number,
  height: number,
  depth: number,
  radius: number,
  segments: number,
) {
  const geometry = useMemo(() => {
    const safeRadius = Math.min(radius, width / 2 - 0.001, height / 2 - 0.001, depth / 2 - 0.001);
    return new RoundedBoxGeometry(width, height, depth, segments, safeRadius);
  }, [width, height, depth, radius, segments]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return geometry;
}
