import { noise2D } from "@remotion/noise";
import type { TelemetrySnapshot } from "../data/types";

/** Tek atımın PQRST dalgası. phase 0–1. Değer ≈ -0.3 … 1. */
export const pqrst = (phase: number) => {
  const g = (c: number, w: number, a: number) => a * Math.exp(-((phase - c) ** 2) / (2 * w * w));
  return g(0.12, 0.022, 0.12) + g(0.235, 0.008, -0.14) + g(0.255, 0.009, 1.0) + g(0.278, 0.01, -0.28) + g(0.5, 0.045, 0.26);
};

/** τ saniyesindeki EKG değeri; desen nabız düzensizliğini belirler. */
export const ekgValue = (tau: number, bpm: number, pattern: TelemetrySnapshot["ekgPattern"], seed: string) => {
  let warp = 0;
  let amp = 1;
  let noise = 0.015;
  if (pattern === "irregular") warp = noise2D(seed, tau * 0.6, 0) * 0.22;
  if (pattern === "chaotic") {
    warp = noise2D(seed, tau * 1.3, 0) * 0.25;
    amp = 0.75 + noise2D(seed, tau * 2, 3) * 0.25;
    noise = 0.05;
  }
  if (pattern === "tachy") noise = 0.03;
  if (pattern === "flat_calm") noise = 0.004; // kusursuz düzgün
  const beat = ((tau + warp) * bpm) / 60;
  const phase = beat - Math.floor(beat);
  return pqrst(phase) * amp + noise2D(`${seed}-n`, tau * 40, 1) * noise;
};
