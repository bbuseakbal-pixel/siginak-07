import React from "react";
import { interpolate } from "remotion";
import { Info, ShieldAlert, TriangleAlert } from "lucide-react";
import type { OnScreenText } from "../data/types";
import { useScene } from "../lib/SceneContext";
import { blink, typewriter } from "../lib/utils";
import { C, FONT_DISPLAY, FONT_MONO } from "../theme";

const visibleAt = (o: OnScreenText, t: number, end: number) => t >= o.atSecond && t < (o.durationSeconds ? o.atSecond + o.durationSeconds : end);

const fadeFor = (o: OnScreenText, t: number, end: number) => {
  const stop = o.durationSeconds ? o.atSecond + o.durationSeconds : end;
  return interpolate(t, [o.atSecond, o.atSecond + 0.15, stop - 0.15, stop], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
};

/** Büyük ortalanmış başlık (title). */
export const TitleTexts: React.FC<{ y?: number; size?: number; x?: number; width?: number; filter?: (o: OnScreenText) => boolean }> = ({ y = 540, size = 120, x = 0, width = 1920, filter }) => {
  const { scene, t, frame } = useScene();
  const items = scene.onScreenText.filter((o) => o.style === "title" && (!filter || filter(o)) && visibleAt(o, t, scene.durationInSeconds));
  return (
    <>
      {items.map((o, i) => {
        const f = fadeFor(o, t, scene.durationInSeconds);
        const scale = interpolate(t, [o.atSecond, o.atSecond + 0.25], [1.25, 1], { extrapolateRight: "clamp" });
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              width,
              top: y,
              transform: `translateY(-50%) scale(${scale})`,
              textAlign: "center",
              fontFamily: FONT_DISPLAY,
              fontWeight: 700,
              fontSize: size,
              letterSpacing: 10,
              color: C.white,
              opacity: f * (blink(frame, 8, 0.85) || t - o.atSecond > 0.6 ? 1 : 0.6),
              textShadow: `0 0 30px ${C.red}, 0 0 60px ${C.red}88, 4px 0 0 rgba(255,0,80,0.6), -4px 0 0 rgba(0,255,230,0.5)`,
              zIndex: 40,
            }}
          >
            {o.text}
          </div>
        );
      })}
    </>
  );
};

/** Sistem mesaj kaydı: label / warning / critical / typewriter satırları bir yığında. */
export const LogTexts: React.FC<{ x: number; y: number; width: number; filter?: (o: OnScreenText) => boolean; fontSize?: number }> = ({
  x,
  y,
  width,
  filter,
  fontSize = 22,
}) => {
  const { scene, t, frame } = useScene();
  const items = scene.onScreenText.filter(
    (o) => ["label", "warning", "critical", "typewriter"].includes(o.style) && (!filter || filter(o)) && visibleAt(o, t, scene.durationInSeconds),
  );
  return (
    <div style={{ position: "absolute", left: x, top: y, width, display: "flex", flexDirection: "column", gap: 8, zIndex: 30 }}>
      {items.map((o, i) => {
        const color = o.style === "critical" ? C.red : o.style === "warning" ? C.amber : o.style === "label" ? C.cyan : C.green;
        const Icon = o.style === "critical" ? ShieldAlert : o.style === "warning" ? TriangleAlert : Info;
        const flash = o.style === "critical" && blink(frame, 30, 0.5);
        return (
          <div
            key={`${o.text}-${i}`}
            style={{
              opacity: fadeFor(o, t, scene.durationInSeconds),
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "8px 14px",
              background: flash ? `${color}33` : "rgba(0,0,0,0.78)",
              border: `1px solid ${color}`,
              boxShadow: `0 0 16px ${color}44`,
              color,
              fontFamily: FONT_MONO,
              fontSize,
              fontWeight: 700,
              letterSpacing: 1,
            }}
          >
            <Icon size={fontSize + 2} style={{ flexShrink: 0 }} />
            <span>{typewriter(o.text, t, o.atSecond, 50)}</span>
          </div>
        );
      })}
    </div>
  );
};

/** Gün damgası (GÜN 24 vb.) — son görünen damga büyük basılır. */
export const DayStamp: React.FC<{ x: number; y: number; size?: number }> = ({ x, y, size = 64 }) => {
  const { scene, t } = useScene();
  const stamps = scene.onScreenText.filter((o) => o.style === "day_stamp" && t >= o.atSecond);
  const last = stamps[stamps.length - 1];
  if (!last) return null;
  const age = t - last.atSecond;
  const scale = interpolate(age, [0, 0.18], [1.6, 1], { extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `scale(${scale})`,
        transformOrigin: "left top",
        fontFamily: FONT_DISPLAY,
        fontWeight: 700,
        fontSize: size,
        letterSpacing: 6,
        color: C.white,
        padding: "4px 18px",
        border: `3px solid ${C.white}`,
        background: "rgba(0,0,0,0.6)",
        opacity: interpolate(age, [0, 0.1], [0, 1], { extrapolateRight: "clamp" }),
        zIndex: 35,
      }}
    >
      {last.text}
    </div>
  );
};
