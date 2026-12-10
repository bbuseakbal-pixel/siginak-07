import React from "react";
import { interpolateColors, random } from "remotion";
import { noise2D } from "@remotion/noise";
import { useScene } from "../lib/SceneContext";
import { C, FONT_MONO } from "../theme";

/** Telsiz spektrum analizörü: üstte anlık spektrum, altta zamanla akan şelale. 433.92 MHz'de 3 darbe. */
export const SpectrumAnalyzer: React.FC<{ width: number; height: number; bursts: number[]; burstLen?: number }> = ({
  width,
  height,
  bursts,
  burstLen = 0.18,
}) => {
  const { t, fps } = useScene();
  const cols = 96;
  const rows = 45;
  const topH = height * 0.36;
  const fallH = height - topH - 40;
  const target = Math.floor(cols * 0.62); // 433.92 MHz sütunu
  const cellW = width / cols;
  const cellH = fallH / rows;
  const level = (col: number, time: number) => {
    const floor = (noise2D("spec", col * 0.18, time * 3) + 1) * 0.12 + random(`s-${col}-${Math.floor(time * fps)}`) * 0.06;
    const burst = bursts.some((b) => time >= b && time < b + burstLen) ? Math.exp(-((col - target) ** 2) / 6) : 0;
    const carrier = Math.exp(-((col - 30) ** 2) / 20) * 0.25; // sabit başka bir yayın
    return Math.min(1, floor + burst * 0.95 + carrier);
  };
  const color = (v: number) => interpolateColors(v, [0, 0.25, 0.5, 0.8, 1], ["#001008", "#0b3a7a", "#16c0a0", "#ffd000", "#ffffff"]);
  const now = Array.from({ length: cols }, (_, c) => level(c, t));
  const anyBurst = bursts.some((b) => t >= b && t < b + burstLen);

  return (
    <div style={{ width, height, position: "relative", fontFamily: FONT_MONO }}>
      <svg width={width} height={topH}>
        {[0.25, 0.5, 0.75].map((g) => (
          <line key={g} x1={0} x2={width} y1={topH * g} y2={topH * g} stroke={C.green} strokeOpacity={0.12} />
        ))}
        <path
          d={now.map((v, c) => `${c === 0 ? "M" : "L"} ${c * cellW + cellW / 2} ${topH - v * topH * 0.92}`).join(" ")}
          stroke={anyBurst ? C.amber : C.green}
          strokeWidth={2}
          fill="none"
        />
        <line x1={target * cellW + cellW / 2} x2={target * cellW + cellW / 2} y1={0} y2={topH} stroke={C.red} strokeDasharray="6 6" strokeOpacity={0.7} />
        <text x={target * cellW + 12} y={22} fill={C.red} fontSize={18}>
          433.92 MHz
        </text>
      </svg>
      <svg width={width} height={fallH} style={{ marginTop: 6 }}>
        {Array.from({ length: rows }).map((_, r) => {
          const time = t - r * (1 / 15);
          if (time < 0) return null;
          return Array.from({ length: cols }).map((__, c) => (
            <rect key={`${r}-${c}`} x={c * cellW} y={r * cellH} width={cellW + 0.5} height={cellH + 0.5} fill={color(level(c, time))} />
          ));
        })}
      </svg>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, color: C.greenDim, marginTop: 4 }}>
        <span>430.00 MHz</span>
        <span>ŞELALE · 15 SATIR/SN</span>
        <span>436.50 MHz</span>
      </div>
    </div>
  );
};
