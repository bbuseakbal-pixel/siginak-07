import React from "react";
import { Activity, Biohazard, Fingerprint, ScanLine, Thermometer, TriangleAlert, Wind } from "lucide-react";
import { CANDIDATES } from "../data/candidates";
import { lerpRange } from "../data/timeline";
import type { TelemetrySnapshot } from "../data/types";
import { anomalyTimeline, SEVERITY_COLOR } from "../lib/anomalies";
import { useScene } from "../lib/SceneContext";
import { blink, ramp, typewriter } from "../lib/utils";
import { C, FONT_DISPLAY, FONT_MONO } from "../theme";
import { EKGTrace } from "./EKGTrace";

const bpmColor = (bpm: number, pattern: TelemetrySnapshot["ekgPattern"]) =>
  pattern === "flat_calm" ? C.cyan : bpm >= 110 ? C.red : bpm >= 95 ? C.amber : C.green;

const Stat: React.FC<{ icon: React.ReactNode; label: string; value: React.ReactNode; color?: string; sub?: React.ReactNode }> = ({
  icon,
  label,
  value,
  color = C.green,
  sub,
}) => (
  <div style={{ padding: "10px 14px", border: `1px solid ${C.panelBorder}`, background: "rgba(0,0,0,0.35)" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, letterSpacing: 2, color: C.greenDim }}>
      {icon}
      {label}
    </div>
    <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 34, color, lineHeight: 1.15 }}>{value}</div>
    {sub}
  </div>
);

/** EKG bloğu (BPM sayısı + iz). */
export const HeartMonitor: React.FC<{
  label: string;
  bpm: number;
  pattern: TelemetrySnapshot["ekgPattern"];
  seed: string;
  width: number;
  height?: number;
  tag?: string;
}> = ({ label, bpm, pattern, seed, width, height = 130, tag }) => {
  const { t, frame } = useScene();
  const color = bpmColor(bpm, pattern);
  const beat = ((t * bpm) / 60) % 1;
  return (
    <div style={{ border: `1px solid ${color}55`, background: "rgba(0,0,0,0.45)", padding: "8px 12px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <div style={{ fontSize: 15, letterSpacing: 3, color, display: "flex", gap: 8, alignItems: "center" }}>
          <Activity size={16} /> {label}
          {tag ? (
            <span style={{ marginLeft: 8, padding: "1px 8px", border: `1px solid ${color}`, color, opacity: blink(frame, 50, 0.7) ? 1 : 0.4 }}>{tag}</span>
          ) : null}
        </div>
        <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 46, color, textShadow: `0 0 14px ${color}` }}>
          <span style={{ fontSize: 22, opacity: beat < 0.15 ? 1 : 0.25, marginRight: 8 }}>♥</span>
          {Math.round(bpm)}
          <span style={{ fontSize: 18, marginLeft: 6 }}>BPM</span>
        </div>
      </div>
      <EKGTrace width={width - 26} height={height - 62} t={t} bpm={bpm} pattern={pattern} color={color} seed={seed} />
    </div>
  );
};

/** Sağ paneldeki biyometrik tarayıcı: EKG, termal, solunum, patojen, anomali listesi ve uyarı pop-up'ı. */
export const BiometricScanner: React.FC<{ tel: TelemetrySnapshot; width: number; height: number }> = ({ tel, width, height }) => {
  const { scene, t, progress, frame } = useScene();
  const profile = CANDIDATES[tel.candidateId];
  const bpm = lerpRange(tel.bpm, progress);
  const resp = lerpRange(tel.respiration, progress);
  const scan = lerpRange(tel.scanProgress, progress);
  const anomalies = anomalyTimeline(scene, tel);
  const visible = anomalies.filter((a) => t >= a.revealAt);
  const firstNew = anomalies.filter((a) => a.isNew).map((a) => a.revealAt);
  const alertAt = firstNew.length ? Math.min(...firstNew) + 0.6 : 1;
  const pathogenKnown = tel.pathogenPercent != null && scan >= 60;
  const pathogenColor = tel.pathogenPercent == null ? C.greenDim : tel.pathogenPercent > 0 ? C.amber : C.green;
  const inner = width - 28;

  return (
    <div style={{ width, height, padding: 14, display: "flex", flexDirection: "column", gap: 12, fontFamily: FONT_MONO, color: C.green }}>
      {/* Başlık */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 30, color: profile.accentColor, letterSpacing: 2 }}>{profile.displayName}</div>
          <div style={{ fontSize: 15, color: C.greenDim, letterSpacing: 1 }}>
            {profile.people.map((p) => `${p.name.toUpperCase()} (${p.age}) — ${p.role.toUpperCase()}`).join(" · ")}
          </div>
        </div>
        <Fingerprint size={40} color={profile.accentColor} opacity={0.7} />
      </div>

      {/* EKG(ler) */}
      <HeartMonitor
        label={tel.secondaryBpm ? "TARIK · EKG" : "EKG · NABIZ"}
        bpm={bpm}
        pattern={tel.ekgPattern}
        seed={`${tel.candidateId}-ekg`}
        width={inner}
        height={tel.secondaryBpm ? 128 : 170}
        tag={tel.ekgPattern === "flat_calm" ? "SABİT" : tel.ekgPattern === "irregular" ? "DÜZENSİZ" : undefined}
      />
      {tel.secondaryBpm ? (
        <HeartMonitor label="ELİF · EKG" bpm={lerpRange(tel.secondaryBpm, progress)} pattern="chaotic" seed="elif-ekg" width={inner} height={128} tag="KORKU" />
      ) : null}

      {/* İstatistikler */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <Stat icon={<Thermometer size={15} />} label="TERMAL ÇEKİRDEK" value={`${tel.thermalCoreC.toFixed(1)}°C`} color={C.amber} />
        <Stat
          icon={<Wind size={15} />}
          label="SOLUNUM"
          value={`${Math.round(resp + (tel.respirationIrregular ? Math.sin(t * 3.1) * 5 : 0))}/dk`}
          color={tel.respirationIrregular ? C.amber : C.green}
          sub={<div style={{ fontSize: 13, color: tel.respirationIrregular ? C.amber : C.greenDim }}>{tel.respirationIrregular ? "RİTİM: DÜZENSİZ" : "RİTİM: DÜZENLİ"}</div>}
        />
        <Stat
          icon={<Biohazard size={15} />}
          label="PATOJEN TARAMASI"
          value={pathogenKnown ? `%${tel.pathogenPercent!.toFixed(1)}` : blink(frame, 20) ? "ÖLÇÜLÜYOR" : "ÖLÇÜLÜYOR."}
          color={pathogenKnown ? pathogenColor : C.greenDim}
          sub={
            pathogenKnown ? (
              <div style={{ fontSize: 13, color: pathogenColor }}>{tel.pathogenPercent === 0 ? "TEMİZ" : "SINIR DEĞER — BELİRSİZ"}</div>
            ) : null
          }
        />
        <Stat
          icon={<ScanLine size={15} />}
          label="TARAMA"
          value={`%${Math.round(scan)}`}
          sub={
            <div style={{ height: 6, background: "rgba(125,255,155,0.15)", marginTop: 4 }}>
              <div style={{ height: "100%", width: `${scan}%`, background: C.green, boxShadow: `0 0 8px ${C.green}` }} />
            </div>
          }
        />
      </div>

      {/* Anomali listesi */}
      <div style={{ flex: 1, border: `1px solid ${C.panelBorder}`, background: "rgba(0,0,0,0.35)", padding: "8px 12px", overflow: "hidden" }}>
        <div style={{ fontSize: 14, letterSpacing: 3, color: C.greenDim, marginBottom: 6 }}>TESPİTLER ({visible.length})</div>
        {visible.map((a) => {
          const color = SEVERITY_COLOR[a.severity];
          const age = t - a.revealAt;
          return (
            <div key={a.id} style={{ marginBottom: 8, opacity: ramp(age, 0, 0.25), borderLeft: `3px solid ${color}`, paddingLeft: 10 }}>
              <div style={{ fontSize: 17, color, fontWeight: 700 }}>{a.isNew ? typewriter(a.label, t, a.revealAt, 45) : a.label}</div>
              <div style={{ fontSize: 14, color: C.white, opacity: 0.65 }}>{a.isNew ? typewriter(a.detail, t, a.revealAt + 0.5, 50) : a.detail}</div>
            </div>
          );
        })}
      </div>

      {/* Gizli anomali uyarısı */}
      {tel.hiddenAnomalyAlert && t >= alertAt ? (
        <div
          style={{
            padding: "10px 14px",
            border: `2px solid ${C.amber}`,
            background: blink(frame, 40, 0.5) ? "rgba(255,176,32,0.22)" : "rgba(255,176,32,0.08)",
            color: C.amber,
            display: "flex",
            gap: 12,
            alignItems: "center",
            fontSize: 18,
            fontWeight: 700,
            opacity: ramp(t, alertAt, 0.2),
          }}
        >
          <TriangleAlert size={26} />
          {typewriter(tel.hiddenAnomalyAlert, t, alertAt, 40)}
        </div>
      ) : null}
    </div>
  );
};
