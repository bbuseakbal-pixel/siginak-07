import React, { useMemo } from "react";
import { interpolate } from "remotion";
import { useScene } from "../lib/SceneContext";
import { activeChunk, buildSpeechChunks } from "../lib/speech";
import { C, FONT_MONO, SPEAKER_COLOR } from "../theme";

/** Konuşmacı etiketli, ekrana gömülü altyazı. */
export const Subtitles: React.FC<{ bottom?: number; left?: number; width?: number }> = ({ bottom = 54, left = 0, width = 1920 }) => {
  const { scene, t } = useScene();
  const chunks = useMemo(() => buildSpeechChunks(scene.intercomLines, scene.durationInSeconds), [scene]);
  const chunk = activeChunk(chunks, t);
  if (!chunk) return null;
  const color = SPEAKER_COLOR[chunk.speaker] ?? C.white;
  const fade = interpolate(t, [chunk.start, chunk.start + 0.12, chunk.end - 0.12, chunk.end], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const isNarrator = chunk.speaker === "ANLATICI";
  return (
    <div style={{ position: "absolute", left, width, bottom, display: "flex", justifyContent: "center", opacity: fade, zIndex: 50 }}>
      <div
        style={{
          maxWidth: Math.min(1500, width - 40),
          padding: "12px 26px",
          background: "rgba(0,0,0,0.72)",
          borderLeft: `4px solid ${color}`,
          fontFamily: FONT_MONO,
          fontSize: 36,
          lineHeight: 1.3,
          color: isNarrator ? C.white : color,
          fontStyle: isNarrator ? "italic" : "normal",
          textShadow: "0 0 10px rgba(0,0,0,0.9)",
        }}
      >
        {!isNarrator ? <span style={{ color, fontWeight: 700, marginRight: 14, fontStyle: "normal" }}>[{chunk.speaker}]</span> : null}
        {chunk.text}
      </div>
    </div>
  );
};
