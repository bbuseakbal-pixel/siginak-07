import React from "react";
import { CANDIDATES } from "../data/candidates";
import { lerpRange } from "../data/timeline";
import type { TelemetrySnapshot } from "../data/types";
import { useScene } from "../lib/SceneContext";
import { C, FONT_DISPLAY, FONT_MONO } from "../theme";
import { EKGTrace } from "./EKGTrace";

/** Mozaik / bölünmüş ekranlarda aday başına küçük biyometri şeridi. */
export const MiniBio: React.FC<{ tel?: TelemetrySnapshot; width: number; height?: number; placeholder?: boolean; name?: string }> = ({
  tel,
  width,
  height = 70,
  placeholder,
  name,
}) => {
  const { t, progress } = useScene();
  const bpm = tel ? lerpRange(tel.bpm, progress) : 0;
  const color = !tel || placeholder ? C.greenDim : tel.ekgPattern === "flat_calm" ? C.cyan : bpm > 110 ? C.red : bpm > 95 ? C.amber : C.green;
  const path = tel?.pathogenPercent;
  return (
    <div style={{ width, height, display: "flex", alignItems: "center", gap: 12, fontFamily: FONT_MONO, background: "rgba(0,0,0,0.6)", padding: "0 12px" }}>
      <div style={{ width: 150 }}>
        <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 18, color: tel ? CANDIDATES[tel.candidateId].accentColor : C.white }}>
          {name ?? (tel ? CANDIDATES[tel.candidateId].displayName : "")}
        </div>
        <div style={{ fontSize: 14, color: C.greenDim }}>
          PATOJEN {placeholder || path == null ? "--" : `%${path.toFixed(1)}`}
        </div>
      </div>
      <div style={{ flex: 1 }}>
        {tel && !placeholder ? <EKGTrace width={width - 300} height={height - 10} t={t} bpm={bpm} pattern={tel.ekgPattern} color={color} seed={`${tel.candidateId}-mini`} windowSec={3} /> : (
          <svg width={width - 300} height={height - 10}>
            <line x1={0} x2={width - 300} y1={(height - 10) * 0.62} y2={(height - 10) * 0.62} stroke={C.greenDim} strokeWidth={2} />
          </svg>
        )}
      </div>
      <div style={{ width: 110, textAlign: "right", fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 30, color }}>
        {placeholder || !tel ? "--" : Math.round(bpm)}
        <span style={{ fontSize: 14 }}> BPM</span>
      </div>
    </div>
  );
};
