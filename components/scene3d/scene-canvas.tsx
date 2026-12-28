"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import { CameraRig, type CameraConfig } from "./camera-rig";
import { STUDIO_BACKGROUND } from "./materials";
import type { SceneComponentProps } from "./types";

function ClockDriver({ clock }: Pick<SceneComponentProps, "clock">) {
  const invalidate = useThree((state) => state.invalidate);
  useFrame((_, delta) => {
    if (clock.running && !clock.reducedMotion) clock.t += Math.min(delta, 0.1);
    if (clock.settleFrames > 0) {
      clock.settleFrames -= 1;
      invalidate();
    }
  }, -1);
  return null;
}

/** Drives rendering at a fixed cap on low-powered devices. */
function FrameCap({ cap, active }: { cap: number | null; active: boolean }) {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    if (!cap || !active) return;
    let raf = 0;
    let last = 0;
    const interval = 1000 / cap - 1;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last >= interval) {
        last = now;
        invalidate();
      }
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [cap, active, invalidate]);
  return null;
}

function ReadySignal({ onReady }: { onReady: () => void }) {
  const frames = useRef(0);
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    frames.current += 1;
    if (frames.current >= 4) {
      done.current = true;
      onReady();
    }
  });
  return null;
}

interface SceneCanvasProps extends SceneComponentProps {
  camera: CameraConfig;
  children: ReactNode;
}

/** Reusable WebGL host: renderer settings, clock, frame cap, camera and lifecycle signals. */
export function SceneCanvas({
  clock,
  active,
  quality,
  onReady,
  onContextLost,
  camera,
  children,
}: SceneCanvasProps) {
  const [dpr, setDpr] = useState<[number, number]>([quality.dpr[0], quality.dpr[1]]);
  const capped = quality.fpsCap !== null;

  return (
    <Canvas
      frameloop={active && !capped ? "always" : "demand"}
      dpr={dpr}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance", stencil: false }}
      camera={{ fov: camera.fov, near: 0.5, far: 400, position: [0, 4, 24] }}
      style={{ touchAction: "pan-y" }}
      resize={{ scroll: false }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.NeutralToneMapping;
        gl.toneMappingExposure = 1;
        gl.transmissionResolutionScale = quality.transmissionScale;
        gl.domElement.addEventListener("webglcontextlost", (event) => {
          event.preventDefault();
          onContextLost();
        });
      }}
    >
      <PerformanceMonitor
        onDecline={() => setDpr((current) => (current[1] > 1 ? [1, 1] : current))}
        flipflops={3}
      />
      <color attach="background" args={[STUDIO_BACKGROUND]} />
      <ClockDriver clock={clock} />
      <FrameCap cap={quality.fpsCap} active={active} />
      <ReadySignal onReady={onReady} />
      <CameraRig clock={clock} config={camera} quality={quality} />
      {children}
    </Canvas>
  );
}
