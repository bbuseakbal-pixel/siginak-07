import { FPS, SCENES } from "./scenes";
import type { Range, Scene } from "./types";

// Sahnelerin kare bazlı zaman çizelgesi (Series / Sequence için).

export interface TimedScene extends Scene {
  index: number;
  startFrame: number;
  durationInFrames: number;
  startSecond: number;
}

export const secondsToFrames = (s: number) => Math.round(s * FPS);

export const TIMELINE: TimedScene[] = (() => {
  let cursor = 0;
  return SCENES.map((scene, index) => {
    const durationInFrames = secondsToFrames(scene.durationInSeconds);
    const timed: TimedScene = {
      ...scene,
      index,
      startFrame: cursor,
      durationInFrames,
      startSecond: cursor / FPS,
    };
    cursor += durationInFrames;
    return timed;
  });
})();

export const TOTAL_FRAMES = TIMELINE.reduce((sum, s) => sum + s.durationInFrames, 0);
export const TOTAL_SECONDS = TOTAL_FRAMES / FPS;

/** Bir Range değerini sahne içi ilerlemeye (0–1) göre doğrusal enterpole eder. */
export const lerpRange = (range: Range, progress: number) =>
  range.from + (range.to - range.from) * Math.min(1, Math.max(0, progress));

/** Range değerini sahne ilerlemesine ya da (untilSecond varsa) saniyeye göre verir. */
export const valueAt = (range: Range, progress: number, t: number) =>
  lerpRange(range, range.untilSecond ? t / range.untilSecond : progress);

/** 754 → "12:34" */
export const formatClock = (totalSeconds: number) => {
  const s = Math.max(0, Math.ceil(totalSeconds));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

export const findSceneAtFrame = (frame: number) =>
  TIMELINE.find((s) => frame >= s.startFrame && frame < s.startFrame + s.durationInFrames) ?? TIMELINE[TIMELINE.length - 1];
