import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { flicker } from "../lib/utils";

/** CRT tarama çizgileri, vinyet, gren ve parlaklık titremesi. Her şeyin en üstünde durur. */
export const CRTOverlay: React.FC<{ tint?: string; intensity?: number }> = ({ tint, intensity = 1 }) => {
  const frame = useCurrentFrame();
  const fl = flicker("crt", frame, 0.6);
  const rollY = ((frame * 3.2) % 1300) - 200; // yavaş yuvarlanan parlak bant
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Gren: küçük SVG gürültü, ölçeklenerek büyütülür (ucuz) */}
      <AbsoluteFill style={{ opacity: 0.07 * intensity, mixBlendMode: "screen" }}>
        <svg width="100%" height="100%" viewBox="0 0 480 270" preserveAspectRatio="none">
          <filter id="crt-grain">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed={frame % 97} />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="480" height="270" filter="url(#crt-grain)" />
        </svg>
      </AbsoluteFill>
      {/* Tarama çizgileri */}
      <AbsoluteFill
        style={{
          backgroundImage: "repeating-linear-gradient(to bottom, rgba(0,0,0,0) 0px, rgba(0,0,0,0) 2px, rgba(0,0,0,0.28) 3px, rgba(0,0,0,0) 4px)",
          opacity: intensity,
        }}
      />
      {/* RGB fosfor maskesi */}
      <AbsoluteFill
        style={{
          backgroundImage: "repeating-linear-gradient(to right, rgba(255,0,0,0.03) 0px, rgba(0,255,0,0.03) 1px, rgba(0,0,255,0.03) 2px)",
        }}
      />
      {/* Yuvarlanan parlak bant */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: rollY,
          height: 180,
          background: "linear-gradient(to bottom, rgba(180,255,200,0), rgba(180,255,200,0.035), rgba(180,255,200,0))",
        }}
      />
      {tint ? <AbsoluteFill style={{ background: tint, mixBlendMode: "overlay" }} /> : null}
      {/* Vinyet + cam kenarı */}
      <AbsoluteFill
        style={{
          background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 85%, rgba(0,0,0,0.92) 100%)",
          boxShadow: "inset 0 0 160px rgba(0,0,0,0.9), inset 0 0 40px rgba(0,0,0,0.8)",
          borderRadius: 28,
        }}
      />
      {/* Parlaklık titremesi */}
      <AbsoluteFill style={{ background: "#000", opacity: 0.02 + fl * 0.05 }} />
    </AbsoluteFill>
  );
};
