export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

export const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount;

/** Normalised progress (0..1) of a time window. */
export const segment = (t: number, start: number, duration: number) =>
  clamp01((t - start) / duration);

export const easeInOutCubic = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

export const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);

export const easeInOutSine = (x: number) => -(Math.cos(Math.PI * x) - 1) / 2;

export const smoothstep = (edge0: number, edge1: number, x: number) => {
  const k = clamp01((x - edge0) / (edge1 - edge0));
  return k * k * (3 - 2 * k);
};

/** Frame-rate independent exponential smoothing. */
export const damp = (current: number, target: number, lambda: number, dt: number) =>
  current + (target - current) * (1 - Math.exp(-lambda * dt));

/** Bell curve over a 0..1 window, used for travelling highlights. */
export const bell = (x: number) => Math.sin(Math.PI * clamp01(x));
