import { interpolate, random } from "remotion";
import { noise2D } from "@remotion/noise";

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** t saniyesinde, start'tan itibaren dur saniyede 0→1. */
export const ramp = (t: number, start: number, dur = 0.4) =>
  interpolate(t, [start, start + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

/** Daktilo: başlangıçtan sonra saniyede cps karakter. */
export const typewriter = (text: string, t: number, start: number, cps = 38) =>
  text.slice(0, Math.max(0, Math.floor((t - start) * cps)));

/** Kare bazlı yanıp sönme (deterministik). */
export const blink = (frame: number, periodFrames = 30, duty = 0.5) => (frame % periodFrames) / periodFrames < duty;

/** Deterministik titreme 0–1. */
export const flicker = (seed: string, frame: number, speed = 0.15) => (noise2D(seed, frame * speed, 0) + 1) / 2;

export const rand = (seed: string | number) => random(seed);

/** Bir sahne başlangıcındaki geçiş/glitch yoğunluğu (0–1). */
export const glitchAmount = (t: number, length = 0.45) => (t < length ? 1 - t / length : 0);
