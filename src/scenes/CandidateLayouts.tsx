import React from "react";
import { CANDIDATES } from "../data/candidates";
import type { CameraId, TelemetrySnapshot } from "../data/types";
import { BiometricScanner, HeartMonitor } from "../components/BiometricScanner";
import { CAMERA_CANDIDATE, CCTVFeed } from "../components/CCTVFeed";
import { DossierPanel } from "../components/DossierPanel";
import { IntercomWaveform } from "../components/IntercomWaveform";
import { MiniBio } from "../components/MiniBio";
import { MonitorShell, Panel } from "../components/MonitorShell";
import { LogTexts, TitleTexts } from "../components/OnScreenTexts";
import { SpectrumAnalyzer } from "../components/SpectrumAnalyzer";
import { lerpRange, valueAt } from "../data/timeline";
import { useScene } from "../lib/SceneContext";
import { blink } from "../lib/utils";
import { C, FONT_DISPLAY } from "../theme";

// Ortak geometri
const CAM = { x: 40, y: 124, w: 1180, h: 640 };
const WAVE = { x: 40, y: 778, w: 1180, h: 160 };
const SIDE = { x: 1244, y: 124, w: 636, h: 904 };
const LEFT_SUBS = { left: 40, width: 1180, bottom: 48 };

const useMainTelemetry = (): TelemetrySnapshot | undefined => {
  const { scene } = useScene();
  const id = CAMERA_CANDIDATE[scene.activeCamera];
  return scene.candidateTelemetry.find((c) => c.candidateId === id) ?? scene.candidateTelemetry[0];
};

const Feed: React.FC<{ camera?: CameraId }> = ({ camera }) => {
  const { scene } = useScene();
  return (
    <div style={{ position: "absolute", left: CAM.x, top: CAM.y }}>
      <CCTVFeed camera={camera ?? scene.activeCamera} width={CAM.w} height={CAM.h} />
    </div>
  );
};

const Wave: React.FC = () => (
  <Panel x={WAVE.x} y={WAVE.y} w={WAVE.w} h={WAVE.h}>
    <IntercomWaveform width={WAVE.w} height={WAVE.h} />
  </Panel>
);

/** Tek kamera + dosya paneli (aday giriş sahneleri). */
export const CctvDossierLayout: React.FC = () => {
  const { scene, progress } = useScene();
  const tel = useMainTelemetry();
  const candidateId = CAMERA_CANDIDATE[scene.activeCamera];
  return (
    <MonitorShell subtitleArea={LEFT_SUBS}>
      <Feed />
      <Wave />
      {candidateId ? <LogTexts x={CAM.x + 24} y={CAM.y + 60} width={700} /> : null}
      {candidateId ? (
        <>
          <Panel x={SIDE.x} y={SIDE.y} w={SIDE.w} h={560} title="ADAY DOSYASI" accent={CANDIDATES[candidateId].accentColor}>
            <DossierPanel candidateId={candidateId} width={SIDE.w} height={520} fontSize={20} maxLines={3} />
          </Panel>
          {tel ? (
            <Panel x={SIDE.x} y={SIDE.y + 580} w={SIDE.w} h={SIDE.h - 580} title="ÖN BİYOMETRİ">
              <div style={{ padding: 12 }}>
                <HeartMonitor
                  label="NABIZ"
                  bpm={lerpRange(tel.bpm, progress)}
                  pattern={tel.ekgPattern}
                  seed={`${tel.candidateId}-pre`}
                  width={SIDE.w - 24}
                  height={SIDE.h - 580 - 60}
                />
              </div>
            </Panel>
          ) : null}
        </>
      ) : (
        <Panel x={SIDE.x} y={SIDE.y} w={SIDE.w} h={SIDE.h} title="SİSTEM DURUMU">
          <SystemReadout sceneId={scene.id} />
        </Panel>
      )}
    </MonitorShell>
  );
};

/** Tek kamera + biyometrik tarayıcı. */
export const CctvBiometricLayout: React.FC = () => {
  const tel = useMainTelemetry();
  const { scene } = useScene();
  return (
    <MonitorShell subtitleArea={LEFT_SUBS}>
      <Feed />
      <Wave />
      {tel ? <LogTexts x={CAM.x + 24} y={CAM.y + 60} width={720} /> : null}
      <Panel x={SIDE.x} y={SIDE.y} w={SIDE.w} h={SIDE.h} title={tel ? "BİYOMETRİK TARAMA" : "SİSTEM DURUMU"} accent={tel ? CANDIDATES[tel.candidateId].accentColor : C.green}>
        {tel ? (
          <BiometricScanner tel={tel} width={SIDE.w} height={SIDE.h - 34} />
        ) : (
          <SystemReadout sceneId={scene.id} />
        )}
      </Panel>
    </MonitorShell>
  );
};

/** Aday olmayan sahneler için (Gün 1–3) büyük sistem göstergeleri + olay kaydı. */
export const SystemReadout: React.FC<{ sceneId: string }> = () => {
  const { scene, t, progress } = useScene();
  const hud = scene.hudState;
  const co2 = valueAt(hud.co2Ppm, progress, t);
  const o2 = valueAt(hud.oxygen, progress, t);
  const supply = valueAt(hud.supplyDays, progress, t);
  const rows = [
    { label: "CO2", value: `${Math.round(co2)} ppm`, frac: co2 / 2500, color: co2 > 1500 ? C.red : co2 > 1000 ? C.amber : C.green },
    { label: "OKSİJEN", value: `%${o2.toFixed(1)}`, frac: o2 / 100, color: C.green },
    { label: "ERZAK", value: `${Math.round(supply)} GÜN`, frac: supply / 180, color: supply < 120 ? C.red : C.green },
    { label: "KAPI AÇILIŞINA", value: `${hud.daysUntilOpen ?? "--"} GÜN`, frac: (hud.daysUntilOpen ?? 0) / 180, color: C.amber },
  ];
  return (
    <div style={{ padding: 18, display: "flex", flexDirection: "column", gap: 14 }}>
      {rows.map((r) => (
        <div key={r.label} style={{ border: `1px solid ${C.panelBorder}`, padding: "10px 14px", background: "rgba(0,0,0,0.35)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <span style={{ fontSize: 16, letterSpacing: 3, color: "#5fae78" }}>{r.label}</span>
            <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 40, color: r.color }}>{r.value}</span>
          </div>
          <div style={{ height: 8, background: "rgba(125,255,155,0.12)", marginTop: 6 }}>
            <div style={{ height: "100%", width: `${Math.min(100, r.frac * 100)}%`, background: r.color, boxShadow: `0 0 10px ${r.color}` }} />
          </div>
        </div>
      ))}
      <div style={{ position: "relative", height: 260 }}>
        <LogTexts x={0} y={0} width={600} fontSize={20} />
      </div>
    </div>
  );
};

/** Tam ekran dosya / veritabanı + küçük kamera. */
export const DossierFullLayout: React.FC = () => {
  const { scene, progress } = useScene();
  const tel = useMainTelemetry();
  const candidateId = CAMERA_CANDIDATE[scene.activeCamera]!;
  const extra = scene.onScreenText
    .filter((o) => o.style !== "title")
    .map((o) => ({ text: o.text, atSecond: o.atSecond, color: o.style === "critical" ? C.red : o.text.includes("DOĞRULANDI") ? C.green : C.amber }));
  return (
    <MonitorShell subtitleArea={LEFT_SUBS}>
      <Panel x={CAM.x} y={CAM.y} w={CAM.w} h={814} title="ULUSAL KAYIT · VERİTABANI SORGUSU" accent={CANDIDATES[candidateId].accentColor}>
        <DossierPanel candidateId={candidateId} width={CAM.w} height={780} extraLines={extra} fontSize={25} />
      </Panel>
      <div style={{ position: "absolute", left: SIDE.x, top: SIDE.y }}>
        <CCTVFeed camera={scene.activeCamera} width={SIDE.w} height={358} compact markers={false} />
      </div>
      {tel ? (
        <Panel x={SIDE.x} y={SIDE.y + 376} w={SIDE.w} h={SIDE.h - 376} title="BİYOMETRİK ÖZET" accent={CANDIDATES[candidateId].accentColor}>
          <div style={{ padding: 12, display: "flex", flexDirection: "column", gap: 12 }}>
            <HeartMonitor label="NABIZ" bpm={lerpRange(tel.bpm, progress)} pattern={tel.ekgPattern} seed={`${tel.candidateId}-df`} width={SIDE.w - 24} height={170} />
            <IntercomWaveform width={SIDE.w - 24} height={140} />
            {tel.hiddenAnomalyAlert ? (
              <div style={{ border: `2px solid ${C.amber}`, color: C.amber, padding: "10px 14px", fontSize: 18, fontWeight: 700, background: "rgba(255,176,32,0.12)" }}>
                ⚠ {tel.hiddenAnomalyAlert}
              </div>
            ) : null}
          </div>
        </Panel>
      ) : null}
    </MonitorShell>
  );
};

/** Telsiz spektrum analizörü (CAM-03 sinyali). */
export const SpectrumLayout: React.FC = () => {
  const { scene, t, frame } = useScene();
  const tel = useMainTelemetry();
  const bursts = scene.sfx.filter((s) => s.file.includes("beep_short")).map((s) => s.atSecond);
  const lock = bursts.length ? t >= bursts[bursts.length - 1] + 0.3 : false;
  return (
    <MonitorShell subtitleArea={LEFT_SUBS}>
      <Panel x={CAM.x} y={CAM.y} w={CAM.w} h={CAM.h} title="RF SPEKTRUM ANALİZÖRÜ · 430–436.5 MHz" accent={C.amber}>
        <div style={{ padding: 14 }}>
          <SpectrumAnalyzer width={CAM.w - 28} height={CAM.h - 34 - 28} bursts={bursts} />
        </div>
      </Panel>
      <Wave />
      <div style={{ position: "absolute", left: SIDE.x, top: SIDE.y }}>
        <CCTVFeed camera={scene.activeCamera} width={SIDE.w} height={358} compact />
        {lock ? (
          <div
            style={{
              position: "absolute",
              inset: 0,
              border: `4px solid ${blink(frame, 20) ? C.red : "transparent"}`,
            }}
          />
        ) : null}
      </div>
      <Panel x={SIDE.x} y={SIDE.y + 376} w={SIDE.w} h={SIDE.h - 376} title="KAYNAK ÜÇGENLEMESİ" accent={lock ? C.red : C.amber}>
        <div style={{ padding: 18, fontSize: 22, lineHeight: 1.6, color: C.white }}>
          <div>FREKANS: <b style={{ color: C.amber }}>433.92 MHz</b></div>
          <div>MODÜLASYON: <b>OOK · ŞİFRELİ</b></div>
          <div>DARBE: <b style={{ color: C.red }}>{bursts.filter((b) => t >= b).length} / 3</b></div>
          <div>KAYNAK: <b style={{ color: lock ? C.red : C.greenDim }}>{lock ? "CAM-03 · CEKET İÇ CEBİ" : "HESAPLANIYOR…"}</b></div>
          {tel?.hiddenAnomalyAlert && lock ? (
            <div style={{ marginTop: 16, border: `2px solid ${C.red}`, padding: "10px 14px", color: C.red, fontWeight: 700, background: blink(frame, 30) ? "rgba(255,59,59,0.2)" : "transparent" }}>
              ⚠ {tel.hiddenAnomalyAlert}
            </div>
          ) : null}
        </div>
      </Panel>
    </MonitorShell>
  );
};

/** İki kamera yan yana. */
export const SplitLayout: React.FC = () => {
  const { scene } = useScene();
  const cams = (scene.secondaryCameras ?? ["CAM-03", "CAM-05"]).slice(0, 2);
  const correct = scene.kind === "outcome_correct";
  const w = 910;
  const h = 512;
  return (
    <MonitorShell>
      {cams.map((cam, i) => {
        const id = CAMERA_CANDIDATE[cam];
        const tel = scene.candidateTelemetry.find((c) => c.candidateId === id);
        const x = 40 + i * (w + 20);
        return (
          <React.Fragment key={cam}>
            <div style={{ position: "absolute", left: x, top: 124 }}>
              <CCTVFeed camera={cam} width={w} height={h} compact={false} onlyNew={!correct} stamp={correct ? { text: "SEÇİLDİ", color: C.green } : undefined} />
            </div>
            <div style={{ position: "absolute", left: x, top: 124 + h + 10 }}>
              <MiniBio tel={tel} width={w} height={90} />
            </div>
          </React.Fragment>
        );
      })}
      {correct ? (
        <LogTexts x={40} y={760} width={1840} fontSize={26} />
      ) : (
        <LogTexts x={40} y={124 + h + 160} width={1840} fontSize={26} />
      )}
      {!correct ? (
        <div
          style={{
            position: "absolute",
            left: 40,
            top: 124 + h + 116,
            width: 1840,
            textAlign: "center",
            fontFamily: FONT_DISPLAY,
            fontSize: 26,
            letterSpacing: 4,
            color: C.greenDim,
          }}
        >
          ÇAPRAZ KAMERA HAREKET TAKİBİ · BEKLEME KORİDORU
        </div>
      ) : null}
    </MonitorShell>
  );
};

/** 5 kameralık mozaik (3 üst + 2 alt). */
export const MosaicLayout: React.FC = () => {
  const { scene, t } = useScene();
  const cams = (scene.secondaryCameras ?? ["CAM-01", "CAM-02", "CAM-03", "CAM-04", "CAM-05"]) as CameraId[];
  const w = 600;
  const h = 300;
  const gap = 20;
  const pos = (i: number) =>
    i < 3 ? { x: 40 + i * (w + gap), y: 124 } : { x: 40 + (w + gap) / 2 + (i - 3) * (w + gap), y: 124 + h + 80 + gap };
  const warnings = scene.onScreenText.filter((o) => o.style === "warning");
  const perCamWarnings = warnings.length === cams.length;
  const placeholder = scene.kind === "briefing" || scene.kind === "hook";
  return (
    <MonitorShell>
      {cams.map((cam, i) => {
        const p = pos(i);
        const id = CAMERA_CANDIDATE[cam];
        const tel = scene.candidateTelemetry.find((c) => c.candidateId === id);
        const warn = perCamWarnings ? warnings[i] : undefined;
        const active = warn && t >= warn.atSecond && t < warn.atSecond + (warn.durationSeconds ?? 1.5);
        return (
          <React.Fragment key={cam}>
            <div style={{ position: "absolute", left: p.x, top: p.y, outline: active ? `4px solid ${C.amber}` : "none" }}>
              <CCTVFeed camera={cam} width={w} height={h} compact markers={false} />
              {active ? (
                <div
                  style={{
                    position: "absolute",
                    left: "50%",
                    top: "50%",
                    transform: "translate(-50%,-50%)",
                    fontFamily: FONT_DISPLAY,
                    fontWeight: 700,
                    fontSize: 64,
                    color: C.amber,
                    textShadow: `0 0 20px ${C.amber}, 0 0 4px #000`,
                    background: "rgba(0,0,0,0.55)",
                    padding: "4px 20px",
                  }}
                >
                  {warn!.text}
                </div>
              ) : null}
            </div>
            <div style={{ position: "absolute", left: p.x, top: p.y + h + 6 }}>
              <MiniBio tel={tel} width={w} height={64} placeholder={placeholder || !tel} name={CANDIDATES[id!]?.displayName} />
            </div>
          </React.Fragment>
        );
      })}
      <TitleTexts y={520} size={130} />
    </MonitorShell>
  );
};
