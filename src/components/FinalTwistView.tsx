import React from "react";
import { interpolate, random } from "remotion";
import { noise2D } from "@remotion/noise";
import { B2_SILHOUETTE_COUNT, B2_SILHOUETTE_TEMP_C } from "../data/candidates";
import { useScene } from "../lib/SceneContext";
import { blink } from "../lib/utils";
import { C, FONT_DISPLAY, FONT_MONO } from "../theme";
import { THERMAL_SCALE, thermalColor } from "./cctv/palette";
import { makeDrift, PhotoStage, pl, pv, ThermalFigure } from "./cctv/Photo";
import { GlitchLayer } from "./Glitch";

interface Fig {
  i: number;
  /** viewBox: merkez x, ayak y, yükseklik, genişlik */
  x: number;
  y: number;
  h: number;
  w: number;
  real: boolean;
}

/** Fotoğrafta görünen 12 siluet (fotoğraf pikseli: x1, x2, y1, y2), önden arkaya. */
const REAL: [number, number, number, number][] = [
  [600, 665, 290, 600],
  [1200, 1285, 295, 590],
  [1155, 1200, 205, 420],
  [705, 755, 200, 385],
  [975, 1020, 180, 330],
  [765, 810, 190, 325],
  [1100, 1145, 155, 310],
  [835, 870, 140, 265],
  [920, 955, 135, 245],
  [1005, 1035, 130, 225],
  [1058, 1090, 130, 220],
  [875, 900, 135, 220],
];

/** 47 siluet: 12'si fotoğrafta seçilebilir, kalan 35'i koridorun derinliğindeki karanlıkta. */
const FIGS: Fig[] = (() => {
  const out: Fig[] = REAL.map(([x1, x2, y1, y2], i) => {
    const a = pv((x1 + x2) / 2, y2);
    return { i, x: a.x, y: a.y, h: pl(y2 - y1), w: pl(x2 - x1), real: true };
  });
  const rest = B2_SILHOUETTE_COUNT - REAL.length;
  for (let k = 0; k < rest; k++) {
    const depth = random(`fd-${k}`); // 0 = en uzak
    const feet = 128 + depth * 95;
    const h = 38 + depth * 70;
    const spread = 70 + depth * 150;
    const x = 955 + (random(`fx-${k}`) - 0.5) * 2 * spread;
    const a = pv(x, feet);
    out.push({ i: out.length, x: a.x, y: a.y, h: pl(h), w: pl(h * 0.24), real: false });
  }
  return out;
})();

/** Beliriş sırası: önce fotoğrafta seçilebilenler, sonra derinlik (yakından uzağa). */
const ORDER = [...FIGS].sort((a, b) => (a.real === b.real ? b.h - a.h : a.real ? -1 : 1)).map((f) => f.i);
/** Çizim sırası: uzaktan yakına. */
const DRAW = [...FIGS].sort((a, b) => a.y - b.y);

/**
 * CAM-B2 (ALT KAT TERMAL): karanlıkta asansöre dönük hareketsiz 47 soğuk insansı siluet.
 * mode="reveal" (S34) siluetleri tek tek belirtir, mode="elevator" (S35) asansör göstergesini oynatır.
 */
export const FinalTwistView: React.FC<{ width: number; height: number; mode: "reveal" | "elevator" }> = ({ width, height, mode }) => {
  const { t, frame } = useScene();
  const reveal = mode === "reveal";
  const visibleCount = reveal ? Math.floor(interpolate(t, [4, 19], [0, B2_SILHOUETTE_COUNT], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })) : B2_SILHOUETTE_COUNT;
  const visible = new Set(ORDER.slice(0, visibleCount));
  const elevatorFloor = mode === "elevator" ? (t < 4 ? "--" : t < 6.5 ? "B2" : "B1") : "B2";
  const elevatorWarm = mode === "elevator" && t > 3.5 ? interpolate(t, [3.5, 6.5], [0, 1], { extrapolateRight: "clamp" }) : 0;
  const headsUp = mode === "elevator" ? interpolate(t, [6.5, 7.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  const lastAdded = ORDER[visibleCount - 1];
  const sweep = reveal ? interpolate(t, [0.5, 3.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  const drift = makeDrift(t, "camb2", { k: 1.03 + (mode === "elevator" ? t * 0.004 : 0), amp: 0.25 });
  const endDoor = [pv(905, 40), pv(1015, 140)];

  return (
    <div style={{ width, height, position: "relative", overflow: "hidden", background: "#000", fontFamily: FONT_MONO }}>
      <PhotoStage spec={{ photo: "b2_koridor", filter: "thermalDeep", drift }} width={width} height={height}>
        {/* Koridor sonundaki asansör kapısı ısınır */}
        <rect
          x={endDoor[0].x}
          y={endDoor[0].y}
          width={endDoor[1].x - endDoor[0].x}
          height={endDoor[1].y - endDoor[0].y}
          fill={thermalColor(12 + elevatorWarm * 22)}
          opacity={0.25 + elevatorWarm * 0.7}
          style={{ filter: "blur(6px)" }}
        />
        {/* Siluetler: uzaktan yakına */}
        {DRAW.map((f) =>
          visible.has(f.i) ? (
            <ThermalFigure key={f.i} x={f.x} y={f.y - headsUp * f.h * 0.02} h={f.h} w={f.w} c={B2_SILHOUETTE_TEMP_C} opacity={f.real ? 0.88 : 0.4 + Math.min(1, f.h / 45) * 0.45} />
          ) : null,
        )}
        {/* Yeni tespit edilen siluet için işaret */}
        {reveal && lastAdded != null && visibleCount > 0 && visibleCount < B2_SILHOUETTE_COUNT
          ? (() => {
              const f = FIGS[lastAdded];
              const pad = Math.max(3, f.h * 0.06);
              const bw = Math.max(f.w, f.h * 0.3) + pad * 2;
              return (
                <g>
                  <rect x={f.x - bw / 2} y={f.y - f.h - pad} width={bw} height={f.h + pad * 2} fill="none" stroke={C.cyan} strokeWidth={1.4} />
                  <text x={f.x + bw / 2 + 5} y={f.y - f.h + 8} fill={C.cyan} fontSize={11}>
                    {B2_SILHOUETTE_TEMP_C.toFixed(1)}°C
                  </text>
                </g>
              );
            })()
          : null}
        {/* Tespit edilmiş tüm siluetler: ince çerçeve */}
        {DRAW.map((f) =>
          visible.has(f.i) && f.i !== lastAdded && f.real ? (
            <rect key={`b${f.i}`} x={f.x - Math.max(f.w, f.h * 0.3) / 2 - 3} y={f.y - f.h - 3} width={Math.max(f.w, f.h * 0.3) + 6} height={f.h + 6} fill="none" stroke={C.cyan} strokeOpacity={0.5} strokeWidth={0.9} />
          ) : null,
        )}
        {/* Termal tarama süpürmesi */}
        {reveal && sweep < 1 ? <rect x={-50} y={540 * sweep - 4} width={1100} height={8} fill="#ffffff" opacity={0.25} /> : null}
        {reveal ? <rect x={-50} y={540 * sweep} width={1100} height={600} fill="#000" opacity={0.9 * (1 - sweep)} /> : null}
      </PhotoStage>

      {/* Kamera arayüzü */}
      <div style={{ position: "absolute", left: 24, top: 20, color: C.white, fontSize: 24, letterSpacing: 3, display: "flex", gap: 16, alignItems: "center" }}>
        <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, color: C.red }}>CAM-B2 (ALT KAT TERMAL)</span>
        <span style={{ width: 14, height: 14, borderRadius: 14, background: blink(frame, 60, 0.6) ? C.red : "transparent" }} />
        <span style={{ fontSize: 18, opacity: 0.8 }}>REC · GÜN 003</span>
      </div>
      <div style={{ position: "absolute", right: 24, top: 20, textAlign: "right", color: C.cyan, fontSize: 22 }}>
        <div>
          SİLUET: <b style={{ fontFamily: FONT_DISPLAY, fontSize: 40, color: visibleCount === B2_SILHOUETTE_COUNT ? C.red : C.cyan }}>{String(visibleCount).padStart(2, "0")}</b>
        </div>
        <div style={{ fontSize: 18, opacity: 0.85 }}>HAREKET: YOK · NABIZ: TESPİT EDİLEMEDİ</div>
      </div>
      {/* Asansör göstergesi */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          bottom: 30,
          transform: "translateX(-50%)",
          display: "flex",
          gap: 18,
          alignItems: "center",
          padding: "10px 22px",
          background: "rgba(0,0,0,0.7)",
          border: `1px solid ${C.red}88`,
          color: C.white,
          fontSize: 22,
          letterSpacing: 3,
        }}
      >
        ASANSÖR
        {["B2", "B1", "K"].map((f) => (
          <span
            key={f}
            style={{
              fontFamily: FONT_DISPLAY,
              fontWeight: 700,
              fontSize: 30,
              padding: "0 12px",
              color: elevatorFloor === f ? "#fff" : "#444",
              background: elevatorFloor === f ? C.red : "transparent",
              boxShadow: elevatorFloor === f ? `0 0 24px ${C.red}` : "none",
            }}
          >
            {f}
          </span>
        ))}
        <span style={{ fontSize: 26 }}>{mode === "elevator" && t > 3.5 ? "▲" : ""}</span>
      </div>
      {/* Termal skala */}
      <div style={{ position: "absolute", left: 24, bottom: 34, display: "flex", alignItems: "center", gap: 8, fontSize: 14, color: C.white }}>
        TERMAL · LWIR
        <div style={{ width: 180, height: 10, background: `linear-gradient(to right, ${THERMAL_SCALE.colors.join(",")})` }} />
        ORTAM 9°C
      </div>
      <GlitchLayer amount={reveal ? (t < 0.5 ? 1 - t / 0.5 : noise2D("b2g", t * 2, 0) > 0.75 ? 0.3 : 0) : 0} seed="b2" />
      <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(to bottom, rgba(0,0,0,0) 0px, rgba(0,0,0,0.25) 2px, rgba(0,0,0,0) 3px)", boxShadow: "inset 0 0 120px rgba(0,0,0,0.9)" }} />
    </div>
  );
};
