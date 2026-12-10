import React from "react";
import { AbsoluteFill } from "remotion";
import { z } from "zod";
import { FinalTwistView } from "../components/FinalTwistView";
import { PhotoPlate, type PhotoName } from "../components/cctv/Photo";
import { TIMELINE } from "../data/timeline";
import { SceneProvider } from "../lib/SceneContext";
import { C, FONT_DISPLAY, FONT_MONO } from "../theme";

// YouTube kapak görseli (1280x720). B kapağı S34'ün 22. saniyesini kullanır (kare 1320). Bkz. npm run kapak
export const kapakSchema = z.object({ variant: z.enum(["a", "b"]) });

const stroke = (c = "#000", w = 6): React.CSSProperties => ({
  WebkitTextStroke: `${w}px ${c}`,
  paintOrder: "stroke fill",
  textShadow: `0 6px 0 ${c}, 0 0 40px rgba(0,0,0,0.9)`,
});

const Scan: React.FC = () => (
  <AbsoluteFill
    style={{
      background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.18) 0px, rgba(0,0,0,0.18) 1px, transparent 2px, transparent 4px)",
      pointerEvents: "none",
    }}
  />
);

const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.75 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,${strength}) 100%)` }} />
);

const CANDS: { photo: PhotoName; cam: string; name: string }[] = [
  { photo: "selin", cam: "CAM-01", name: "SELİN" },
  { photo: "murat", cam: "CAM-02", name: "MURAT" },
  { photo: "tarik_elif", cam: "CAM-03", name: "TARIK & ELİF" },
  { photo: "hakan", cam: "CAM-04", name: "HAKAN" },
  { photo: "zeynep", cam: "CAM-05", name: "ZEYNEP" },
];

/** A: beş aday, iki yer. */
const VariantA: React.FC = () => {
  const W = 244;
  const H = 410;
  const gap = 8;
  const x0 = (1280 - (W * 5 + gap * 4)) / 2;
  return (
    <AbsoluteFill style={{ background: "#030806" }}>
      {CANDS.map((c, i) => (
        <div key={c.photo} style={{ position: "absolute", left: x0 + i * (W + gap), top: 16, width: W, height: H, overflow: "hidden", border: `3px solid ${C.green}`, boxSizing: "border-box" }}>
          <PhotoPlate spec={{ photo: c.photo, filter: "nightVision", drift: { k: 1.12, dx: 0, dy: 12, cx: 500, cy: 200 } }} width={W - 6} height={H - 6} />
          <div style={{ position: "absolute", left: 8, top: 6, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 18, color: C.white, textShadow: "0 0 6px #000" }}>{c.cam}</div>
          <div style={{ position: "absolute", right: 8, top: 8, width: 12, height: 12, borderRadius: 6, background: C.red, boxShadow: `0 0 10px ${C.red}` }} />
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "18px 0 6px", textAlign: "center", fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 24, color: C.white, background: "linear-gradient(transparent, rgba(0,0,0,0.85))" }}>
            {c.name}
          </div>
        </div>
      ))}
      <Scan />
      {/* Kırmızı bant */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 444,
          padding: "4px 26px",
          background: C.red,
          color: "#fff",
          fontFamily: FONT_DISPLAY,
          fontWeight: 700,
          fontSize: 58,
          letterSpacing: 2,
          transform: "translateX(-50%) rotate(-2deg)",
          whiteSpace: "nowrap",
          boxShadow: "0 8px 24px rgba(0,0,0,0.7)",
        }}
      >
        SIĞINAKTA 2 YER KALDI
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 22, textAlign: "center", fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 136, lineHeight: 1, color: "#fff", ...stroke("#000", 10) }}>
        KİMİ <span style={{ color: C.amber }}>SEÇERSİN?</span>
      </div>
    </AbsoluteFill>
  );
};

/** B: B2'deki 47 soğuk siluet. */
const VariantB: React.FC = () => {
  const scene = TIMELINE.find((s) => s.id === "S34_camb2_reveal")!;
  const k = 1280 / 1594;
  return (
    <AbsoluteFill style={{ background: "#05030f" }}>
      <div style={{ position: "absolute", left: 0, top: -40, width: 1594, height: 814, transform: `scale(${k * 1.12})`, transformOrigin: "30% 0" }}>
        <SceneProvider scene={scene}>
          <FinalTwistView width={1594} height={814} mode="reveal" />
        </SceneProvider>
      </div>
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.65) 38%, transparent 62%)" }} />
      <Vignette strength={0.6} />
      <Scan />
      <div style={{ position: "absolute", left: 44, top: 60, padding: "4px 18px", background: C.red, color: "#fff", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 30, letterSpacing: 3 }}>
        ● CAM-B2 · GÜN 3
      </div>
      <div style={{ position: "absolute", left: 40, top: 150, fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 150, lineHeight: 0.95, color: "#fff", ...stroke("#000", 10) }}>
        ASIL
        <br />
        TEHLİKE
        <br />
        <span style={{ color: C.red }}>İÇERİDE</span>
      </div>
      <div style={{ position: "absolute", left: 48, bottom: 40, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 34, color: C.cyan, textShadow: "0 0 12px #000" }}>
        47 SİLUET · NABIZ: YOK
      </div>
    </AbsoluteFill>
  );
};

export const Kapak: React.FC<z.infer<typeof kapakSchema>> = ({ variant }) => (variant === "a" ? <VariantA /> : <VariantB />);
