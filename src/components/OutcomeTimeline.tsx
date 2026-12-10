import React from "react";
import { interpolate } from "remotion";
import { Skull } from "lucide-react";
import { CANDIDATES } from "../data/candidates";
import { useScene } from "../lib/SceneContext";
import { blink, ramp, typewriter } from "../lib/utils";
import { C, FONT_DISPLAY, FONT_MONO } from "../theme";

export interface SimEvent {
  at: number; // sahne içi saniye
  stamp: string;
  text: string;
  severity?: "info" | "warn" | "critical";
}

export interface SimConfig {
  /** Zaman çizelgesi uç değerleri ve etiketleri */
  scaleLabel: (v: number) => string;
  max: number;
  /** Oynatma kafasının hedef noktaları [saniye, değer] */
  keyframes: [number, number][];
  failAt: number; // değer
  failLabel: string;
  events: SimEvent[];
}

export const SIM_CONFIG: Record<string, SimConfig> = {
  S24_wrong_selin: {
    max: 30,
    scaleLabel: (v) => `GÜN ${String(Math.round(v)).padStart(2, "0")}`,
    keyframes: [
      [0.5, 1],
      [6, 7],
      [10, 24],
    ],
    failAt: 24,
    failLabel: "GÜN 24 · PATOJEN SALINIMI",
    events: [
      { at: 1, stamp: "GÜN 01", text: "DR. SELİN DEMİR İÇERİDE — REVİR KURULDU" },
      { at: 5.5, stamp: "GÜN 07", text: "14 SAKİN TEDAVİ EDİLDİ · ATEŞ DÜŞÜRÜCÜ STOKU %40" },
      { at: 10, stamp: "GÜN 24", text: "İLAÇ STOKU: 0 — SELİN REVİRDE YOK", severity: "warn" },
      { at: 17, stamp: "GÜN 24", text: "HAVALANDIRMA F-2: BİYOLOJİK KONTAMİNASYON", severity: "critical" },
      { at: 22, stamp: "GÜN 25", text: "PATOJEN TÜM KORİDORLARDA · %84", severity: "critical" },
    ],
  },
  S25_wrong_tarik: {
    max: 6,
    scaleLabel: (v) => {
      const mins = 22 * 60 + v * 60;
      return `${String(Math.floor(mins / 60) % 24).padStart(2, "0")}:${String(Math.floor(mins % 60)).padStart(2, "0")}`;
    },
    keyframes: [
      [0.5, 0],
      [7, 5.28],
      [14, 5.3],
      [24, 5.33],
    ],
    failAt: 5.3,
    failLabel: "GECE 01 · 03:18 · KAPI AÇIK",
    events: [
      { at: 1, stamp: "22:00", text: "TARIK VE ELİF YERLEŞTİRİLDİ — B1 YATAKHANE" },
      { at: 7, stamp: "03:17", text: "KONTROL ODASI ELEKTRİK KESİNTİSİ", severity: "warn" },
      { at: 11, stamp: "03:17", text: "RF SİNYAL · 433.92 MHz · 3 DARBE", severity: "warn" },
      { at: 14, stamp: "03:18", text: "ANA KAPI MANUEL KOL İLE AÇILDI", severity: "critical" },
      { at: 17, stamp: "03:19", text: "20 TERMAL İMZA İÇERİDE", severity: "critical" },
    ],
  },
  S26_wrong_hakan: {
    max: 20,
    scaleLabel: (v) => `GÜN ${String(Math.round(v)).padStart(2, "0")}`,
    keyframes: [
      [0.5, 1],
      [5, 9],
      [8, 14],
    ],
    failAt: 14,
    failLabel: "GÜN 14 · KONTROL ODASI İHLALİ",
    events: [
      { at: 1, stamp: "GÜN 03", text: "HAKAN SOYLU 'GİZLİ DEPO'YU ARIYOR — BULUNAMADI" },
      { at: 4.5, stamp: "GÜN 09", text: "ERZAK SAYIMINDA UYUŞMAZLIK", severity: "warn" },
      { at: 9.5, stamp: "GÜN 14", text: "02:40 · KONTROL ODASI KAPISI AÇILDI", severity: "critical" },
      { at: 14, stamp: "GÜN 14", text: "SİLAH TESPİT EDİLDİ — NÖBETÇİ ETKİSİZ", severity: "critical" },
      { at: 18, stamp: "GÜN 14", text: "ERİŞİM: H. SOYLU (TEK YETKİ)", severity: "critical" },
    ],
  },
};

const sevColor = (s?: SimEvent["severity"]) => (s === "critical" ? C.red : s === "warn" ? C.amber : C.cyan);

/** Üstte gün çizelgesi + oynatma kafası; sağda olay kaydı. */
export const OutcomeTimeline: React.FC<{ x: number; y: number; width: number; config: SimConfig }> = ({ x, y, width, config }) => {
  const { t, frame } = useScene();
  const times = config.keyframes.map((k) => k[0]);
  const vals = config.keyframes.map((k) => k[1]);
  const head = interpolate(t, times, vals, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const px = (v: number) => (v / config.max) * (width - 40) + 20;
  const failed = head >= config.failAt - 0.01;
  const ticks = Array.from({ length: 6 }, (_, i) => (config.max / 5) * i);
  return (
    <div style={{ position: "absolute", left: x, top: y, width, height: 120, fontFamily: FONT_MONO }}>
      <svg width={width} height={120}>
        <line x1={20} x2={width - 20} y1={60} y2={60} stroke={C.violet} strokeWidth={3} strokeOpacity={0.5} />
        <line x1={20} x2={px(head)} y1={60} y2={60} stroke={failed ? C.red : C.violet} strokeWidth={5} />
        {ticks.map((v) => (
          <g key={v}>
            <line x1={px(v)} x2={px(v)} y1={50} y2={70} stroke={C.violet} />
            <text x={px(v)} y={98} fill={C.violet} fontSize={16} textAnchor="middle">
              {config.scaleLabel(v)}
            </text>
          </g>
        ))}
        {/* Kırılma noktası */}
        <g>
          <circle cx={px(config.failAt)} cy={60} r={12} fill={failed && blink(frame, 20) ? C.red : "transparent"} stroke={C.red} strokeWidth={2} />
          <text x={Math.min(width - 260, px(config.failAt) + 18)} y={34} fill={C.red} fontSize={18} fontWeight={700} opacity={failed ? 1 : 0.4}>
            {config.failLabel}
          </text>
        </g>
        {/* Oynatma kafası */}
        <polygon points={`${px(head) - 10},28 ${px(head) + 10},28 ${px(head)},44`} fill={C.white} />
        <text x={px(head)} y={20} fill={C.white} fontSize={16} textAnchor="middle">
          {config.scaleLabel(head)}
        </text>
      </svg>
    </div>
  );
};

/** Simülasyon olay kaydı (sağ panel). */
export const SimEventLog: React.FC<{ config: SimConfig; width: number; candidateIds?: string[] }> = ({ config, width, candidateIds }) => {
  const { t, frame } = useScene();
  const names = (candidateIds ?? []).map((id) => CANDIDATES[id as keyof typeof CANDIDATES]?.displayName).filter(Boolean);
  const done = t > (config.events[config.events.length - 1]?.at ?? 0) + 2;
  return (
    <div style={{ width, padding: 16, fontFamily: FONT_MONO }}>
      <div style={{ fontSize: 16, letterSpacing: 3, color: C.violet }}>SEÇİM</div>
      <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 32, color: C.white, marginBottom: 14 }}>{names.join(" + ")}</div>
      {config.events.map((e, i) =>
        t >= e.at ? (
          <div key={i} style={{ display: "flex", gap: 12, marginBottom: 12, opacity: ramp(t, e.at, 0.2) }}>
            <div style={{ width: 92, flexShrink: 0, color: sevColor(e.severity), fontWeight: 700, fontSize: 18 }}>{e.stamp}</div>
            <div style={{ color: e.severity === "critical" ? C.red : C.white, fontSize: 19, lineHeight: 1.3 }}>{typewriter(e.text, t, e.at, 55)}</div>
          </div>
        ) : null,
      )}
      {done ? (
        <div
          style={{
            marginTop: 20,
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: "12px 16px",
            border: `3px solid ${C.red}`,
            color: C.red,
            fontFamily: FONT_DISPLAY,
            fontWeight: 700,
            fontSize: 30,
            letterSpacing: 4,
            background: blink(frame, 30) ? "rgba(255,59,59,0.2)" : "transparent",
          }}
        >
          <Skull size={34} /> SIĞINAK KAYBEDİLDİ
        </div>
      ) : null}
    </div>
  );
};
