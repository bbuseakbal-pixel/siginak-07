import React from "react";
import { AbsoluteFill } from "remotion";
import { useScene } from "../lib/SceneContext";
import { blink } from "../lib/utils";
import { ALERT_COLOR, C, FONT_MONO } from "../theme";
import { CRTOverlay } from "./CRTOverlay";
import { StatusBar } from "./StatusBar";
import { Subtitles } from "./Subtitles";

/**
 * Kontrol odası monitörü: üst durum barı, ana görüntü alanı, alt bilgi şeridi,
 * altyazı, alarm kenar ışıması ve CRT katmanı.
 */
export const MonitorShell: React.FC<{
  children: React.ReactNode;
  hideStatusBar?: boolean;
  hideSubtitles?: boolean;
  crtIntensity?: number;
  /** Altyazının yatay alanı (yan paneli olan düzenlerde sol sütun). */
  subtitleArea?: { left: number; width: number; bottom?: number };
}> = ({ children, hideStatusBar, hideSubtitles, crtIntensity = 1, subtitleArea }) => {
  const { scene, frame } = useScene();
  const level = scene.hudState.alertLevel;
  const alertColor = ALERT_COLOR[level];
  const pulse = level === "CRITICAL" || level === "BREACH" ? (blink(frame, 36, 0.5) ? 0.55 : 0.2) : 0;
  const sim = level === "SIMULATION" || scene.kind === "outcome_wrong";

  return (
    <AbsoluteFill style={{ background: C.bg, fontFamily: FONT_MONO, color: C.green, overflow: "hidden" }}>
      {/* Panel dokusu */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(rgba(125,255,155,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(125,255,155,0.035) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
      <AbsoluteFill>{children}</AbsoluteFill>
      {!hideStatusBar ? <StatusBar /> : null}

      {/* Alt bilgi şeridi */}
      {!hideStatusBar ? (
        <div
          style={{
            position: "absolute",
            left: 40,
            right: 40,
            bottom: 12,
            height: 28,
            display: "flex",
            justifyContent: "space-between",
            fontSize: 15,
            letterSpacing: 2,
            color: C.greenDim,
          }}
        >
          <span>NÖBETÇİ TERMİNALİ · OTURUM 0x07A3</span>
          <span>{sim ? "◆ SİMÜLASYON PROJEKSİYONU — GERÇEK DEĞİL" : `SAHNE ${String(scene.index + 1).padStart(2, "0")} · ${scene.title.toUpperCase()}`}</span>
          <span>KAYIT ● {String(Math.floor(frame / 60)).padStart(4, "0")}</span>
        </div>
      ) : null}

      {!hideSubtitles ? <Subtitles {...subtitleArea} /> : null}

      {/* Alarm kenar ışıması */}
      {pulse > 0 ? <AbsoluteFill style={{ boxShadow: `inset 0 0 220px ${alertColor}`, opacity: pulse, pointerEvents: "none" }} /> : null}
      {sim ? <AbsoluteFill style={{ boxShadow: `inset 0 0 180px ${C.violet}55`, pointerEvents: "none" }} /> : null}

      <CRTOverlay intensity={crtIntensity} tint={sim ? "rgba(140,80,255,0.08)" : undefined} />
    </AbsoluteFill>
  );
};

/** Paneller için ortak çerçeve. */
export const Panel: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  title?: string;
  accent?: string;
  children?: React.ReactNode;
  style?: React.CSSProperties;
  right?: React.ReactNode;
}> = ({ x, y, w, h, title, accent = C.green, children, style, right }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      background: C.panel,
      border: `1px solid ${accent}44`,
      boxShadow: `0 0 24px ${accent}14, inset 0 0 30px rgba(0,0,0,0.6)`,
      overflow: "hidden",
      ...style,
    }}
  >
    {title ? (
      <div
        style={{
          height: 34,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 14px",
          fontSize: 16,
          letterSpacing: 3,
          color: accent,
          background: `${accent}14`,
          borderBottom: `1px solid ${accent}33`,
        }}
      >
        <span>▌{title}</span>
        {right}
      </div>
    ) : null}
    <div style={{ position: "relative", width: "100%", height: title ? h - 34 : h }}>{children}</div>
  </div>
);
