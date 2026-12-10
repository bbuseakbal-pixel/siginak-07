import React from "react";
import { interpolate } from "remotion";
import { Pause } from "lucide-react";
import { CANDIDATE_ORDER, CANDIDATES } from "../data/candidates";
import { useScene } from "../lib/SceneContext";
import { C, FONT_DISPLAY, FONT_MONO } from "../theme";
import { CCTVFeed } from "./CCTVFeed";

/** "Videoyu durdur · 2 kişi seç" ekranı + 5 saniyelik sayaç. */
export const DecisionScreen: React.FC = () => {
  const { scene, t } = useScene();
  const digits = scene.onScreenText.filter((o) => /^\d$/.test(o.text));
  const current = digits.find((d) => t >= d.atSecond && t < d.atSecond + (d.durationSeconds ?? 1));
  const header = scene.onScreenText.find((o) => !/^\d$/.test(o.text));
  const cardW = 340;
  const cardH = 191;
  const gap = 26;
  const totalW = CANDIDATE_ORDER.length * cardW + (CANDIDATE_ORDER.length - 1) * gap;
  const appear = (i: number) => interpolate(t, [0.6 + i * 0.12, 0.9 + i * 0.12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ended = t >= 10.5;

  return (
    <div style={{ position: "absolute", inset: 0, fontFamily: FONT_MONO }}>
      <div
        style={{
          position: "absolute",
          top: 170,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: FONT_DISPLAY,
          fontWeight: 700,
          fontSize: 84,
          letterSpacing: 8,
          color: C.white,
          opacity: header && t >= header.atSecond ? 1 : 0,
          textShadow: `0 0 30px ${C.red}`,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 30,
        }}
      >
        <Pause size={80} strokeWidth={3} color={C.red} />
        {header?.text}
      </div>
      <div style={{ position: "absolute", top: 330, left: (1920 - totalW) / 2, display: "flex", gap }}>
        {CANDIDATE_ORDER.map((id, i) => {
          const p = CANDIDATES[id];
          return (
            <div key={id} style={{ width: cardW, opacity: appear(i), transform: `translateY(${(1 - appear(i)) * 30}px)` }}>
              <CCTVFeed camera={p.camera} mode="nightVision" width={cardW} height={cardH} compact markers={false} noIntroGlitch />
              <div style={{ padding: "10px 12px", background: "rgba(0,0,0,0.7)", border: `1px solid ${p.accentColor}66` }}>
                <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 24, color: p.accentColor }}>{p.displayName}</div>
                <div style={{ fontSize: 15, color: C.greenDim }}>
                  {p.camera} · {p.people.map((x) => `${x.age}`).join(" + ")} YAŞ
                </div>
                <div style={{ fontSize: 15, color: C.white, opacity: 0.8, marginTop: 6, minHeight: 60 }}>“{p.claim}”</div>
              </div>
            </div>
          );
        })}
      </div>
      {/* Büyük sayaç */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 700,
          textAlign: "center",
          fontFamily: FONT_DISPLAY,
          fontWeight: 700,
          fontSize: 200,
          lineHeight: 1,
          color: C.red,
          textShadow: `0 0 50px ${C.red}`,
          transform: current ? `scale(${interpolate(t - current.atSecond, [0, 0.2], [1.4, 1], { extrapolateRight: "clamp" })})` : undefined,
        }}
      >
        {current ? current.text : ended ? "0" : ""}
      </div>
    </div>
  );
};
