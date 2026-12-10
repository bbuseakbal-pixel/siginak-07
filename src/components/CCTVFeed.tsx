import React from "react";
import { interpolate } from "remotion";
import { CANDIDATES } from "../data/candidates";
import type { CameraId, CameraMode, CandidateId, TelemetrySnapshot } from "../data/types";
import { anomalyTimeline, SEVERITY_COLOR } from "../lib/anomalies";
import { useScene } from "../lib/SceneContext";
import { blink, glitchAmount } from "../lib/utils";
import { C, FONT_DISPLAY, FONT_MONO } from "../theme";
import { renderCameraContent } from "./cctv/CameraContent";
import { VB_H, VB_W } from "./cctv/Environment";
import { THERMAL_SCALE } from "./cctv/palette";
import { PhotoPlate } from "./cctv/Photo";
import { GlitchLayer } from "./Glitch";

export const CAMERA_LABEL: Partial<Record<CameraId, string>> = {
  "CAM-01": "GİRİŞ TÜNELİ A · KUZEY",
  "CAM-02": "GİRİŞ TÜNELİ A · RAMPA",
  "CAM-03": "BEKLEME KORİDORU · BATI",
  "CAM-04": "SERVİS TÜNELİ B",
  "CAM-05": "BEKLEME KORİDORU · DOĞU",
  "CAM-B1-FILTRE": "B1 · FİLTRE ODASI",
  "CAM-B1-SERA": "B1 · HİDROPONİK SERA",
  "CAM-B2-KAPI": "B1 → B2 GÜVENLİK KAPISI",
  "CAM-B2": "B2 · ALT KAT TERMAL",
  "CAM-KONTROL": "ANA KAPI · KONTROL ODASI",
};

export const CAMERA_CANDIDATE: Partial<Record<CameraId, CandidateId>> = {
  "CAM-01": "selin",
  "CAM-02": "murat",
  "CAM-03": "tarik_elif",
  "CAM-04": "hakan",
  "CAM-05": "zeynep",
};

const MODE_LABEL: Record<CameraMode, string> = {
  normal: "GÜNDÜZ / DÜŞÜK IŞIK",
  nightVision: "IR GECE GÖRÜŞÜ",
  thermal: "TERMAL · LWIR",
  static: "SİNYAL KAYBI",
  offline: "ÇEVRİMDIŞI",
};

/** Sahnedeki mod değişimlerine göre o anki kamera modu ve geçiş glitch'i. */
export const useCameraMode = (base: CameraMode) => {
  const { scene, t } = useScene();
  let mode = base;
  let switchGlitch = 0;
  for (const sw of scene.modeSwitches ?? []) {
    if (t >= sw.atSecond) mode = sw.mode;
    const d = t - sw.atSecond;
    if (d >= -0.1 && d < 0.5) switchGlitch = Math.max(switchGlitch, 1 - Math.abs(d) / 0.5);
  }
  return { mode, switchGlitch };
};

/** Hikâye içi saat damgası. */
const useTimestamp = () => {
  const { scene, progress, frame } = useScene();
  const hud = scene.hudState;
  if (hud.countdown) {
    const remaining = hud.countdown.from + (hud.countdown.to - hud.countdown.from) * (hud.countdownFrozen ? 0 : progress);
    const elapsed = 720 - remaining;
    const base = 23 * 3600 + 36 * 60;
    const total = Math.floor(base + elapsed);
    const hh = String(Math.floor(total / 3600) % 24).padStart(2, "0");
    const mm = String(Math.floor(total / 60) % 60).padStart(2, "0");
    const ss = String(total % 60).padStart(2, "0");
    return `09.12.2026  ${hh}:${mm}:${ss}`;
  }
  const s = Math.floor(frame / 60);
  return `${hud.dayLabel ?? "GÜN 000"}  04:${String(12 + Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

export interface CCTVFeedProps {
  camera: CameraId;
  mode?: CameraMode;
  width: number;
  height: number;
  /** Anomali işaretçilerini ve etiketleri göster. */
  markers?: boolean;
  compact?: boolean;
  /** Başlıktaki ek etiket (örn. REDDEDİLDİ). */
  stamp?: { text: string; color: string };
  dim?: number;
  /** Tüm görüntüyü gri tonlamaya çek. */
  greyscale?: boolean;
  /** Sahne başı glitch'ini kapat. */
  noIntroGlitch?: boolean;
  shake?: number;
  /** Sadece bu sahnede yeni ortaya çıkan anomalileri işaretle. */
  onlyNew?: boolean;
}

export const CCTVFeed: React.FC<CCTVFeedProps> = ({
  camera,
  mode: baseMode,
  width,
  height,
  markers = true,
  compact = false,
  stamp,
  dim = 0,
  greyscale,
  noIntroGlitch,
  shake = 0,
  onlyNew = false,
}) => {
  const { scene, t, frame } = useScene();
  const { mode, switchGlitch } = useCameraMode(baseMode ?? scene.cameraMode);
  const timestamp = useTimestamp();
  const candidateId = CAMERA_CANDIDATE[camera];
  const tel: TelemetrySnapshot | undefined = scene.candidateTelemetry.find((c) => c.candidateId === candidateId);
  const content = renderCameraContent({ camera, mode, sceneId: scene.id, t, frame });
  const anomalies = tel && markers ? anomalyTimeline(scene, tel).filter((a) => content.anchors[a.id] && t >= a.revealAt && (!onlyNew || a.isNew)) : [];

  // Murat'ın yumrukları → kamera sarsıntısı
  const punchShake =
    scene.id === "S09_murat_intro" && camera === "CAM-02"
      ? [0.2, 1.1, 2.0].reduce((acc, p) => acc + (t >= p && t < p + 0.35 ? (1 - (t - p) / 0.35) * 14 : 0), 0)
      : 0;
  const sh = shake + punchShake;
  const dx = sh ? Math.sin(frame * 2.1) * sh : 0;
  const dy = sh ? Math.cos(frame * 2.7) * sh * 0.6 : 0;
  const g = Math.max(noIntroGlitch ? 0 : glitchAmount(t, 0.35) * 0.8, switchGlitch, mode === "static" ? 0.9 : 0);
  const fs = compact ? 13 : 17;
  const greenTint = mode === "nightVision";

  return (
    <div style={{ position: "relative", width, height, overflow: "hidden", background: "#000", fontFamily: FONT_MONO }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate(${dx}px, ${dy}px) scale(${1 + (sh ? 0.03 : 0)})`,
          filter: `${greyscale ? "grayscale(1) " : ""}${greenTint ? "contrast(1.15) brightness(1.05)" : "contrast(1.08)"}`,
        }}
      >
      {content.plate ? <PhotoPlate spec={content.plate} width={width} height={height} /> : null}
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        preserveAspectRatio="xMidYMid slice"
        style={{ position: "absolute", inset: 0 }}
      >
        {content.node}
        {/* Anomali işaretçileri */}
        {anomalies.map((a, i) => {
          const p = content.anchors[a.id];
          const color = SEVERITY_COLOR[a.severity];
          const age = t - a.revealAt;
          const grow = Math.min(1, age / 0.35);
          const ring = 18 + ((age * 30) % 26);
          const right = p.x < VB_W * 0.55;
          const lx = right ? p.x + 70 + (i % 2) * 20 : p.x - 70 - (i % 2) * 20;
          const ly = Math.max(40, p.y - 40 - (i % 3) * 26);
          const label = compact ? a.label.split(":")[0] : a.label;
          const tw = label.length * (compact ? 9.5 : 10.6) + 18;
          return (
            <g key={a.id} opacity={grow}>
              <circle cx={p.x} cy={p.y} r={14 * grow} fill="none" stroke={color} strokeWidth={2.5} />
              <circle cx={p.x} cy={p.y} r={ring} fill="none" stroke={color} strokeWidth={1.2} opacity={1 - ((age * 30) % 26) / 26} />
              <line x1={p.x} y1={p.y} x2={lx} y2={ly + 12} stroke={color} strokeWidth={1.6} />
              <rect x={right ? lx : lx - tw} y={ly} width={tw * grow} height={24} fill="rgba(0,0,0,0.78)" stroke={color} strokeWidth={1.2} />
              <text x={(right ? lx : lx - tw) + 9} y={ly + 17} fill={color} fontSize={compact ? 15 : 16} fontFamily="monospace" opacity={grow > 0.9 ? 1 : 0}>
                {label}
              </text>
            </g>
          );
        })}
      </svg>
      </div>

      {/* Köşe braketleri + nişangâh */}
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        {[
          [14, 14, 1, 1],
          [width - 14, 14, -1, 1],
          [14, height - 14, 1, -1],
          [width - 14, height - 14, -1, -1],
        ].map(([x, y, sx, sy], i) => (
          <path key={i} d={`M ${x} ${y + sy * 34} L ${x} ${y} L ${x + sx * 34} ${y}`} stroke="rgba(230,255,235,0.75)" strokeWidth={2} fill="none" />
        ))}
        {!compact ? (
          <g stroke="rgba(230,255,235,0.25)" strokeWidth={1}>
            <line x1={width / 2 - 24} y1={height / 2} x2={width / 2 - 8} y2={height / 2} />
            <line x1={width / 2 + 8} y1={height / 2} x2={width / 2 + 24} y2={height / 2} />
            <line x1={width / 2} y1={height / 2 - 24} x2={width / 2} y2={height / 2 - 8} />
            <line x1={width / 2} y1={height / 2 + 8} x2={width / 2} y2={height / 2 + 24} />
          </g>
        ) : null}
      </svg>

      {/* Üst etiketler */}
      <div style={{ position: "absolute", left: 22, top: 18, fontSize: fs + 3, color: C.white, textShadow: "0 0 6px #000", letterSpacing: 2 }}>
        <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 700 }}>{camera}</span>
        {!compact ? <span style={{ opacity: 0.75, fontSize: fs }}> · {CAMERA_LABEL[camera] ?? ""}</span> : null}
      </div>
      <div style={{ position: "absolute", right: 22, top: 18, fontSize: fs, color: C.white, textShadow: "0 0 6px #000", display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ width: 12, height: 12, borderRadius: 12, background: blink(frame, 60, 0.6) ? C.red : "transparent" }} />
        REC {!compact ? <span style={{ opacity: 0.8 }}>{timestamp}</span> : null}
      </div>

      {/* Mod etiketi + termal skala */}
      <div style={{ position: "absolute", left: 22, bottom: 16, fontSize: fs - 1, color: mode === "thermal" ? "#ffd27a" : C.green, letterSpacing: 2, textShadow: "0 0 6px #000" }}>
        {MODE_LABEL[mode]}
      </div>
      {mode === "thermal" && !compact ? (
        <div style={{ position: "absolute", right: 22, bottom: 16, display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: C.white }}>
          <span>{THERMAL_SCALE.min}°C</span>
          <div
            style={{
              width: 200,
              height: 10,
              background: `linear-gradient(to right, ${THERMAL_SCALE.colors.join(",")})`,
              border: "1px solid rgba(255,255,255,0.4)",
            }}
          />
          <span>{THERMAL_SCALE.max}°C</span>
        </div>
      ) : null}

      {stamp ? (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: "translate(-50%, -50%) rotate(-8deg)",
            padding: "6px 22px",
            border: `4px solid ${stamp.color}`,
            color: stamp.color,
            fontFamily: FONT_DISPLAY,
            fontWeight: 700,
            fontSize: compact ? 30 : 52,
            letterSpacing: 6,
            background: "rgba(0,0,0,0.5)",
          }}
        >
          {stamp.text}
        </div>
      ) : null}

      {dim > 0 ? <div style={{ position: "absolute", inset: 0, background: "#000", opacity: dim }} /> : null}
      <GlitchLayer amount={g} seed={`${camera}-${scene.id}`} />
      {/* İç tarama çizgileri */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: "repeating-linear-gradient(to bottom, rgba(0,0,0,0.0) 0px, rgba(0,0,0,0.22) 2px, rgba(0,0,0,0) 3px)",
          boxShadow: "inset 0 0 80px rgba(0,0,0,0.85)",
          border: `1px solid ${C.panelBorder}`,
        }}
      />
    </div>
  );
};

/** Aday profiline kısa erişim (başlıklar için). */
export const candidateOf = (camera: CameraId) => {
  const id = CAMERA_CANDIDATE[camera];
  return id ? CANDIDATES[id] : null;
};

export const fadeIn = (t: number, start: number, dur = 0.4) => interpolate(t, [start, start + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
