"use client";

import { Component, useEffect, useRef, useState, type ErrorInfo, type ReactNode } from "react";
import { createClock, detectQuality, hasWebGL } from "./quality";
import type { QualitySettings, SceneComponent } from "./types";

class SceneErrorBoundary extends Component<
  { onError: () => void; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

type Status = "idle" | "loading" | "ready" | "fallback";

interface SceneViewportProps {
  Scene: SceneComponent;
  /** Static artwork shown while loading, when WebGL is unavailable, or on failure. */
  fallback: ReactNode;
  /** Timeline second at which the composition is complete (used for reduced motion). */
  completeAt: number;
  className?: string;
}

/**
 * Client-only host for a procedural 3D scene. The page stays usable without it:
 * the fallback artwork is always rendered underneath and the canvas fades in on top.
 */
export function SceneViewport({ Scene, fallback, completeAt, className = "" }: SceneViewportProps) {
  const container = useRef<HTMLDivElement>(null);
  const clock = useRef(createClock()).current;
  const [status, setStatus] = useState<Status>("idle");
  const [quality, setQuality] = useState<QualitySettings | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const [pageVisible, setPageVisible] = useState(true);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!hasWebGL()) {
      setStatus("fallback");
      return;
    }
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(query.matches);
    const onChange = () => setReducedMotion(query.matches);
    query.addEventListener("change", onChange);
    setQuality(detectQuality());

    const start = () => setStatus((current) => (current === "idle" ? "loading" : current));
    const hasIdle = typeof window.requestIdleCallback === "function";
    const idle = hasIdle
      ? window.requestIdleCallback(start, { timeout: 1200 })
      : window.setTimeout(start, 200);

    return () => {
      query.removeEventListener("change", onChange);
      if (hasIdle) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
    };
  }, []);

  useEffect(() => {
    const node = container.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      rootMargin: "120px",
    });
    observer.observe(node);
    const onVisibility = () => setPageVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const mounted = status === "loading" || status === "ready";
  const visible = inView && pageVisible;
  const active = mounted && visible && !paused && !reducedMotion;

  useEffect(() => {
    clock.reducedMotion = reducedMotion;
    if (reducedMotion) clock.t = completeAt;
    clock.running = status === "ready" && visible && !paused && !reducedMotion;
    clock.settleFrames = Math.max(clock.settleFrames, 30);
  }, [clock, completeAt, paused, reducedMotion, status, visible]);

  const fail = () => setStatus("fallback");
  const restore = () => {
    setAttempt((value) => value + 1);
    setStatus("loading");
  };

  return (
    <div ref={container} className={`relative overflow-hidden ${className}`}>
      <div className="absolute inset-0">{fallback}</div>

      {mounted && quality && (
        <div
          aria-hidden="true"
          className={`absolute inset-0 transition-opacity duration-1000 motion-reduce:transition-none ${
            status === "ready" ? "opacity-100" : "opacity-0"
          }`}
        >
          <SceneErrorBoundary key={attempt} onError={fail}>
            <Scene
              clock={clock}
              active={active}
              quality={quality}
              onReady={() => setStatus("ready")}
              onContextLost={() => {
                fail();
                window.setTimeout(restore, 1500);
              }}
            />
          </SceneErrorBoundary>
        </div>
      )}

      {status === "ready" && !reducedMotion && (
        <button
          type="button"
          onClick={() => setPaused((value) => !value)}
          className="absolute right-4 bottom-4 z-10 inline-flex min-h-11 items-center gap-2 rounded-control border border-border bg-background/85 px-4 text-sm font-semibold text-foreground backdrop-blur transition-colors hover:bg-foreground hover:text-background"
        >
          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
            {paused ? (
              <path d="M3 1.5v11l9-5.5-9-5.5Z" />
            ) : (
              <>
                <rect x="2.5" y="1.5" width="3" height="11" rx="0.75" />
                <rect x="8.5" y="1.5" width="3" height="11" rx="0.75" />
              </>
            )}
          </svg>
          {paused ? "Resume animation" : "Pause animation"}
        </button>
      )}
    </div>
  );
}
