import { VO_TIMING } from "./voTimingData";
import type { Scene } from "./types";

/**
 * Seslendirme kaydedildiğinde replikler planlanandan uzun/kısa olabilir.
 * scripts/build-vo.ts gerçek süreleri ölçüp voTimingData.ts'i üretir; burada:
 *  - repliklerin başlangıcı ve süresi gerçek kayda göre ayarlanır,
 *  - sahne süresi gerekirse uzatılır,
 *  - sahnedeki diğer tüm zamanlı olaylar (sfx, ekran yazıları, mod geçişleri, ipucu belirişleri…)
 *    eski replik başlangıçlarından yenilerine parça parça doğrusal bir zaman eşlemesiyle kaydırılır.
 */
export const makeWarp = (oldPts: number[], newPts: number[]) => (t: number) => {
  for (let i = 1; i < oldPts.length; i++) {
    if (t <= oldPts[i]) {
      const a = oldPts[i - 1];
      const b = oldPts[i];
      const k = b > a ? (t - a) / (b - a) : 0;
      return newPts[i - 1] + (newPts[i] - newPts[i - 1]) * k;
    }
  }
  return t + (newPts[newPts.length - 1] - oldPts[oldPts.length - 1]);
};

const TIME_KEYS = new Set(["atSecond", "untilSecond"]);

const warpDeep = <T>(v: T, f: (t: number) => number): T => {
  if (Array.isArray(v)) return v.map((x) => warpDeep(x, f)) as T;
  if (v && typeof v === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v as Record<string, unknown>)) {
      if (TIME_KEYS.has(k) && typeof x === "number") out[k] = Math.round(f(x) * 100) / 100;
      else if (k === "revealAt" && x && typeof x === "object")
        out[k] = Object.fromEntries(Object.entries(x as Record<string, number>).map(([id, t]) => [id, Math.round(f(t) * 100) / 100]));
      else out[k] = warpDeep(x, f);
    }
    return out as T;
  }
  return v;
};

export const applyVoTiming = (scenes: Scene[]): Scene[] =>
  scenes.map((s) => {
    const vt = VO_TIMING[s.id];
    if (!vt || vt.starts.length !== s.intercomLines.length) return s;
    // Zaman eşlemesinin dayanak noktaları: sahne başı, her replik başlangıcı, sahne sonu.
    const oldPts = [0];
    const newPts = [0];
    s.intercomLines.forEach((l, i) => {
      if (l.atSecond > oldPts[oldPts.length - 1] && vt.starts[i] >= newPts[newPts.length - 1]) {
        oldPts.push(l.atSecond);
        newPts.push(vt.starts[i]);
      }
    });
    oldPts.push(Math.max(s.durationInSeconds, oldPts[oldPts.length - 1] + 0.01));
    newPts.push(Math.max(vt.duration, newPts[newPts.length - 1] + 0.01));
    const f = makeWarp(oldPts, newPts);
    const { intercomLines, ...rest } = s;
    return {
      ...warpDeep(rest, f),
      durationInSeconds: vt.duration,
      intercomLines: intercomLines.map((l, i) => ({ ...l, atSecond: vt.starts[i], duration: vt.durs[i] })),
    };
  });
