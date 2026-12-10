import React from "react";
import type { TelemetrySnapshot } from "../data/types";
import { ekgValue } from "../lib/ekg";

/** Monitörlerdeki gibi soldan sağa yazan, önündeki boşlukla eski izi silen EKG. */
export const EKGTrace: React.FC<{
  width: number;
  height: number;
  t: number;
  bpm: number;
  pattern: TelemetrySnapshot["ekgPattern"];
  color: string;
  seed: string;
  windowSec?: number;
  flatline?: boolean;
}> = ({ width, height, t, bpm, pattern, color, seed, windowSec = 4, flatline }) => {
  const step = 3;
  const head = ((t % windowSec) / windowSec) * width;
  const sweepStart = t - (t % windowSec);
  const gap = 26;
  const mid = height * 0.62;
  const amp = height * 0.5;
  let d = "";
  let pen = false;
  for (let x = 0; x <= width; x += step) {
    if (x > head && x < head + gap) {
      pen = false;
      continue;
    }
    const tau = x <= head ? sweepStart + (x / width) * windowSec : sweepStart - windowSec + (x / width) * windowSec;
    if (tau < 0) {
      pen = false;
      continue;
    }
    const v = flatline ? 0 : ekgValue(tau, bpm, pattern, seed);
    const y = mid - v * amp;
    d += `${pen ? "L" : "M"} ${x.toFixed(1)} ${y.toFixed(1)} `;
    pen = true;
  }
  const headTau = t;
  const headY = mid - (flatline ? 0 : ekgValue(headTau, bpm, pattern, seed)) * amp;
  return (
    <svg width={width} height={height} style={{ display: "block" }}>
      {Array.from({ length: Math.floor(width / 40) + 1 }).map((_, i) => (
        <line key={`v${i}`} x1={i * 40} y1={0} x2={i * 40} y2={height} stroke={color} strokeOpacity={0.08} />
      ))}
      {Array.from({ length: Math.floor(height / 40) + 1 }).map((_, i) => (
        <line key={`h${i}`} x1={0} y1={i * 40} x2={width} y2={i * 40} stroke={color} strokeOpacity={0.08} />
      ))}
      <path d={d} stroke={color} strokeWidth={2.6} fill="none" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 5px ${color})` }} />
      <circle cx={head} cy={headY} r={4.5} fill="#ffffff" style={{ filter: `drop-shadow(0 0 8px ${color})` }} />
    </svg>
  );
};
