import React from "react";
import { AbsoluteFill, Series, useCurrentFrame } from "remotion";
import { formatClock, lerpRange, TIMELINE, type TimedScene } from "../data/timeline";

const mono: React.CSSProperties = { fontFamily: "'JetBrains Mono', 'Courier New', monospace" };

/** Bir sahnenin verisini CRT-yeşil metin olarak gösterir (Aşama 1 doğrulama görünümü). */
export const ScenePlaceholder: React.FC<{ scene: TimedScene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const progress = frame / scene.durationInFrames;
  const hud = scene.hudState;
  const countdown = hud.countdown ? formatClock(hud.countdownFrozen ? hud.countdown.from : lerpRange(hud.countdown, progress)) : "MÜHÜRLENDİ";

  return (
    <AbsoluteFill style={{ ...mono, color: "#7dff9b", background: "#020403", padding: 60, fontSize: 26, lineHeight: 1.45 }}>
      <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "2px solid #7dff9b55", paddingBottom: 12, fontSize: 30 }}>
        <span>SIĞINAK-07</span>
        <span style={{ color: hud.capacityAlert ? "#ff4d4d" : "#7dff9b" }}>KAPASİTE: {hud.capacity}</span>
        <span>O2: %{lerpRange(hud.oxygen, progress).toFixed(1)}</span>
        <span>ERZAK: {Math.round(lerpRange(hud.supplyDays, progress))} GÜN</span>
        <span style={{ color: "#ffcf4d" }}>{hud.daysUntilOpen != null && !hud.countdown ? `AÇILIŞA: ${hud.daysUntilOpen} GÜN` : `MÜHÜRLEME: ${countdown}`}</span>
        <span>[{hud.alertLevel}]</span>
      </div>
      <div style={{ marginTop: 30, fontSize: 44, color: "#fff" }}>
        {scene.id} — {scene.title}
      </div>
      <div style={{ opacity: 0.7 }}>
        AKT {scene.act} · {scene.kind} · layout={scene.layout} · kamera={scene.activeCamera} ({scene.cameraMode}) · geçiş={scene.transitionIn} ·{" "}
        {scene.durationInSeconds}s @ {formatClock(scene.startSecond)}
      </div>
      <div style={{ marginTop: 30, maxWidth: 1600, color: "#d8ffe0" }}>“{scene.narrationText}”</div>
      {scene.candidateTelemetry.map((t) => (
        <div key={t.candidateId} style={{ marginTop: 18, color: "#9fd8ff" }}>
          ▸ {t.candidateId.toUpperCase()} · BPM {Math.round(lerpRange(t.bpm, progress))}
          {t.secondaryBpm ? ` / ${Math.round(lerpRange(t.secondaryBpm, progress))}` : ""} · {t.thermalCoreC}°C · PATOJEN{" "}
          {t.pathogenPercent == null ? "--" : `%${t.pathogenPercent.toFixed(1)}`} · TARAMA %{Math.round(lerpRange(t.scanProgress, progress))}
          {t.hiddenAnomalyAlert ? <span style={{ color: "#ffcf4d" }}> · ⚠ {t.hiddenAnomalyAlert}</span> : null}
        </div>
      ))}
      <div style={{ position: "absolute", left: 60, right: 60, bottom: 50, height: 8, background: "#7dff9b22" }}>
        <div style={{ width: `${progress * 100}%`, height: "100%", background: "#7dff9b" }} />
      </div>
    </AbsoluteFill>
  );
};

export const SceneDebugView: React.FC = () => (
  <Series>
    {TIMELINE.map((scene) => (
      <Series.Sequence key={scene.id} durationInFrames={scene.durationInFrames} name={scene.id}>
        <ScenePlaceholder scene={scene} />
      </Series.Sequence>
    ))}
  </Series>
);
