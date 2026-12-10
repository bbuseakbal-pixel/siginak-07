import React from "react";
import { AbsoluteFill, interpolate, random } from "remotion";
import { Biohazard, Lock, Package, Users, Wind } from "lucide-react";
import { BunkerSchematic } from "../components/BunkerSchematic";
import { CCTVFeed } from "../components/CCTVFeed";
import { makeDrift, PhotoStage, pl, pv } from "../components/cctv/Photo";
import { CRTOverlay } from "../components/CRTOverlay";
import { DecisionScreen } from "../components/DecisionScreen";
import { FinalTwistView } from "../components/FinalTwistView";
import { IntercomWaveform } from "../components/IntercomWaveform";
import { MonitorShell, Panel } from "../components/MonitorShell";
import { DayStamp, LogTexts, TitleTexts } from "../components/OnScreenTexts";
import { OutcomeTimeline, SIM_CONFIG, SimEventLog } from "../components/OutcomeTimeline";
import { LedRow } from "../components/StatusBar";
import { Subtitles } from "../components/Subtitles";
import { CANDIDATE_ORDER, CANDIDATES } from "../data/candidates";
import { formatClock, lerpRange } from "../data/timeline";
import { useScene } from "../lib/SceneContext";
import { blink, ramp, typewriter } from "../lib/utils";
import { C, FONT_DISPLAY, FONT_MONO } from "../theme";

// ─── S01 · Alarm + CRT açılışı ────────────────────────────
export const AlarmBootLayout: React.FC = () => {
  const { scene, t, frame, progress } = useScene();
  const crt = interpolate(t, [0.6, 1.0, 1.25], [0.004, 0.004, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const crtW = interpolate(t, [0.6, 1.0], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const beam = (t * 200) % 360;
  const cd = scene.hudState.countdown!;
  const remaining = lerpRange(cd, progress);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${crtW}, ${crt})`, opacity: t > 0.6 ? 1 : 0 }}>
        <MonitorShell>
          {/* Dönen alarm ışığı */}
          <AbsoluteFill
            style={{
              background: `conic-gradient(from ${beam}deg at 50% 45%, rgba(255,30,30,0.32) 0deg, rgba(255,30,30,0) 50deg, rgba(255,30,30,0) 180deg, rgba(255,30,30,0.32) 200deg, rgba(255,30,30,0) 250deg)`,
              mixBlendMode: "screen",
            }}
          />
          <div style={{ position: "absolute", top: 230, left: 0, right: 0, textAlign: "center" }}>
            <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 64, letterSpacing: 18, color: C.red, opacity: blink(frame, 30, 0.6) ? 1 : 0.35, textShadow: `0 0 40px ${C.red}` }}>
              ⚠ UYARI ⚠
            </div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 34, color: C.white, marginTop: 20, letterSpacing: 4 }}>{typewriter("ANA KAPI MÜHÜRLEME PROTOKOLÜ BAŞLATILDI", t, 1.4, 34)}</div>
            <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 260, color: C.amber, lineHeight: 1.1, marginTop: 20, textShadow: `0 0 60px ${C.amber}` }}>
              {t > 2.2 ? formatClock(remaining) : ""}
            </div>
            <div style={{ display: "flex", justifyContent: "center", marginTop: 10 }}>
              <LedRow count={12} size={18} />
            </div>
          </div>
        </MonitorShell>
      </AbsoluteFill>
      {/* Karanlıkta tek kırmızı LED */}
      {t < 1.0 ? (
        <div style={{ position: "absolute", left: 952, top: 532, width: 16, height: 16, borderRadius: 16, background: blink(frame, 24, 0.5) ? C.red : "#300", boxShadow: blink(frame, 24, 0.5) ? `0 0 30px ${C.red}` : "none" }} />
      ) : null}
      {t > 0.6 && t < 1.1 ? <AbsoluteFill style={{ background: "#fff", opacity: interpolate(t, [0.95, 1.1], [0.8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), mixBlendMode: "screen" }} /> : null}
    </AbsoluteFill>
  );
};

// ─── S02 / S31 · Kapasite odak ekranı ─────────────────────
const Gauge: React.FC<{ label: string; value: number; max: number; unit: string; color: string; icon: React.ReactNode; x: number; y: number }> = ({
  label,
  value,
  max,
  unit,
  color,
  icon,
  x,
  y,
}) => {
  const r = 110;
  const a = Math.min(1, value / max);
  const arc = (frac: number) => {
    const ang = Math.PI * (1 - frac);
    return `${130 + r * Math.cos(ang)} ${150 - r * Math.sin(ang)}`;
  };
  return (
    <Panel x={x} y={y} w={300} h={260} title={label} accent={color}>
      <svg width={300} height={226}>
        <path d={`M ${arc(0)} A ${r} ${r} 0 0 1 ${arc(1)}`} transform="translate(20 0)" stroke={`${color}33`} strokeWidth={18} fill="none" />
        <path d={`M ${arc(0)} A ${r} ${r} 0 0 1 ${arc(a)}`} transform="translate(20 0)" stroke={color} strokeWidth={18} fill="none" style={{ filter: `drop-shadow(0 0 8px ${color})` }} />
      </svg>
      <div style={{ position: "absolute", top: 100, left: 0, right: 0, textAlign: "center", color, fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 46 }}>
        {Math.round(value)}
        <span style={{ fontSize: 20 }}> {unit}</span>
      </div>
      <div style={{ position: "absolute", top: 166, left: 0, right: 0, display: "flex", justifyContent: "center", color: `${color}aa` }}>{icon}</div>
    </Panel>
  );
};

export const HudFocusLayout: React.FC = () => {
  const { scene, t, frame, progress } = useScene();
  const hud = scene.hudState;
  const sealed = hud.capacity === "50/50";
  const filled = sealed ? 50 : 48;
  const zoom = scene.id === "S02_status" ? interpolate(t, [6, 9], [1, 1.06], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  const capColor = sealed ? C.green : C.red;
  return (
    <MonitorShell>
      <div style={{ position: "absolute", left: 40, top: 124 }}>
        <CCTVFeed camera="CAM-KONTROL" width={620} height={350} compact markers={false} />
      </div>
      <Gauge x={40} y={494} label="OKSİJEN" value={lerpRange(hud.oxygen, progress)} max={100} unit="%" color={C.green} icon={<Wind size={34} />} />
      <Gauge x={360} y={494} label="ERZAK" value={lerpRange(hud.supplyDays, progress)} max={180} unit="GÜN" color={lerpRange(hud.supplyDays, progress) < 120 ? C.amber : C.green} icon={<Package size={34} />} />
      {/* Kapasite: 50 kişilik ızgara */}
      <Panel x={700} y={124} w={1180} h={760} title="SAKİN KAPASİTESİ" accent={capColor} style={{ transform: `scale(${zoom})`, transformOrigin: "85% 20%" }}>
        <div style={{ position: "absolute", top: 20, left: 0, right: 0, textAlign: "center" }}>
          <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 210, color: capColor, lineHeight: 1, textShadow: `0 0 50px ${capColor}`, opacity: ramp(t, scene.id === "S02_status" ? 6.2 : 0, 0.3) }}>
            {hud.capacity}
          </div>
          <div style={{ fontSize: 24, letterSpacing: 6, color: C.greenDim, marginTop: 6 }}>{sealed ? "TÜM YERLER DOLU · KAPI MÜHÜRLÜ" : "2 YER BOŞ · MÜHÜRLEMEYE KADAR"}</div>
        </div>
        <div style={{ position: "absolute", top: 320, left: 90, display: "grid", gridTemplateColumns: "repeat(10, 92px)", gap: 8 }}>
          {Array.from({ length: 50 }).map((_, i) => {
            const isFilled = i < filled;
            const show = scene.id === "S02_status" ? t > 2 + i * 0.05 : true;
            const empty = !isFilled;
            return (
              <div
                key={i}
                style={{
                  height: 64,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  border: `1px solid ${empty ? C.red : C.greenDim}`,
                  background: empty ? (blink(frame + i * 5, 40) ? "rgba(255,59,59,0.25)" : "transparent") : "rgba(125,255,155,0.1)",
                  opacity: show ? 1 : 0,
                  color: empty ? C.red : C.green,
                }}
              >
                <Users size={30} opacity={empty ? 0.5 : 0.9} />
              </div>
            );
          })}
        </div>
        <div style={{ position: "absolute", bottom: 18, left: 90, right: 90, display: "flex", justifyContent: "space-between", fontSize: 18, color: C.greenDim, letterSpacing: 2 }}>
          <span>NÖBETÇİ: 1</span>
          <span>B1 / B2 SAKİN: 47</span>
          <span>KAYIT KAYNAĞI: OTOMATİK SAYIM</span>
        </div>
      </Panel>
    </MonitorShell>
  );
};

// ─── S04 · Sığınak şeması ─────────────────────────────────
export const SchematicLayout: React.FC = () => {
  const { scene, t, fps } = useScene();
  const flick = scene.hudState.hiddenFlickers?.find((f) => f.label === "O2 TÜKETİM PROFİLİ");
  const showFlick = flick && t >= flick.atSecond && t < flick.atSecond + flick.frames / fps;
  const row = (label: string, value: string, at: number, color: string = C.green) => (
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, padding: "10px 0", borderBottom: `1px dashed ${C.panelBorder}`, opacity: ramp(t, at, 0.3) }}>
      <span style={{ color: C.greenDim }}>{label}</span>
      <span style={{ color, fontWeight: 700 }}>{value}</span>
    </div>
  );
  return (
    <MonitorShell subtitleArea={{ left: 40, width: 1180, bottom: 48 }}>
      <Panel x={40} y={124} w={1180} h={830} title="SIĞINAK-07 · KESİT ŞEMASI">
        <BunkerSchematic width={1180} height={796} />
      </Panel>
      <Panel x={1244} y={124} w={636} h={500} title="SİSTEM ÖZETİ">
        <div style={{ padding: "8px 22px" }}>
          {row("ERZAK", "180 GÜN", 3)}
          {row("O2 KAPASİTESİ", "50 KİŞİ", 4.5)}
          {row("KAYITLI SAKİN", "48", 6)}
          {row("O2 TÜKETİM PROFİLİ", showFlick ? flick!.value : "48 KİŞİ", 7.5, showFlick ? C.red : C.green)}
          {row("SU REZERVİ", "%91", 9)}
          {row("B2 SENSÖR AĞI", t > 18.5 ? "YANIT YOK" : "BEKLENİYOR…", 10.5, t > 18.5 ? C.red : C.amber)}
        </div>
      </Panel>
      <div style={{ position: "absolute", left: 1244, top: 644 }}>
        <CCTVFeed camera="CAM-B2" mode={t > 18.2 ? "static" : "offline"} width={636} height={310} compact markers={false} noIntroGlitch />
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 46, color: C.red, letterSpacing: 6 }}>
          {t > 18.5 ? "SİNYAL YOK" : ""}
        </div>
      </div>
    </MonitorShell>
  );
};

// ─── S22 · Karar ──────────────────────────────────────────
export const DecisionLayout: React.FC = () => (
  <MonitorShell>
    <DecisionScreen />
  </MonitorShell>
);

// ─── S23–S26 · Yanlış seçim simülasyonları ────────────────
export const OutcomeTimelineLayout: React.FC = () => {
  const { scene, t } = useScene();
  const config = SIM_CONFIG[scene.id];
  if (!config) {
    // S23: simülasyon girişi
    const traps = CANDIDATE_ORDER.filter((id) => CANDIDATES[id].verdict === "TRAP");
    return (
      <MonitorShell>
        <div style={{ position: "absolute", top: 200, left: 0, right: 0, textAlign: "center", fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 76, letterSpacing: 10, color: C.violet, textShadow: `0 0 30px ${C.violet}` }}>
          {typewriter("SİMÜLASYON BAŞLATILIYOR", t, 1, 20)}
        </div>
        <div style={{ position: "absolute", top: 380, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 40 }}>
          {traps.map((id, i) => (
            <div key={id} style={{ opacity: ramp(t, 2.5 + i * 0.5, 0.3) }}>
              <CCTVFeed camera={CANDIDATES[id].camera} mode="nightVision" width={480} height={270} compact markers={false} greyscale noIntroGlitch stamp={{ text: "?", color: C.violet }} />
              <div style={{ textAlign: "center", fontFamily: FONT_DISPLAY, fontSize: 28, color: CANDIDATES[id].accentColor, marginTop: 10 }}>{CANDIDATES[id].displayName}</div>
            </div>
          ))}
        </div>
      </MonitorShell>
    );
  }
  return (
    <MonitorShell subtitleArea={{ left: 40, width: 1180, bottom: 48 }}>
      <OutcomeTimeline x={40} y={118} width={1840} config={config} />
      <div style={{ position: "absolute", left: 40, top: 250 }}>
        <CCTVFeed camera={scene.activeCamera} width={1180} height={660} markers={false} />
      </div>
      <DayStamp x={70} y={330} />
      <Panel x={1244} y={250} w={636} h={778} title="SİMÜLASYON KAYDI" accent={C.violet}>
        <SimEventLog config={config} width={636} candidateIds={scene.outcomeFor} />
      </Panel>
      <LogTexts x={70} y={800} width={1100} filter={(o) => o.style === "critical" && !o.text.startsWith("ERİŞİM")} />
    </MonitorShell>
  );
};

// ─── S28 · Mühürleme ──────────────────────────────────────
export const SealDoorLayout: React.FC = () => {
  const { scene, t, progress } = useScene();
  const pins = scene.sfx.filter((s) => s.file.includes("metal_clank")).map((s) => s.atSecond);
  const allPins = [...pins, ...pins.map((p) => p + 0.4)].sort();
  const doorClose = interpolate(t, [0, 2], [1, 0], { extrapolateRight: "clamp", easing: (x) => 1 - (1 - x) ** 3 });
  const boom = scene.sfx.find((s) => s.file.includes("boom"))?.atSecond ?? 5;
  const shake = t > boom && t < boom + 0.5 ? (1 - (t - boom) / 0.5) * 18 : 0;
  const cd = lerpRange(scene.hudState.countdown!, Math.min(1, progress * (scene.durationInSeconds / 5)));
  const sealed = t >= boom;
  return (
    <MonitorShell>
      <div style={{ position: "absolute", left: 40, top: 124, width: 1100, height: 900, transform: `translate(${Math.sin(t * 80) * shake}px, ${Math.cos(t * 70) * shake}px)` }}>
        <PhotoStage spec={{ photo: "ana_kapi", filter: "normal", drift: makeDrift(t, "seal", { amp: 0.3 }), css: sealed ? "brightness(0.85)" : undefined }} width={1100} height={830}>
          {/* Kapı kanadı: açık boşluk kapanır */}
          {doorClose > 0.001
            ? (() => {
                const a = pv(910 - 270 * doorClose, 150);
                const b = pv(910 + 270 * doorClose, 752);
                return <rect x={a.x} y={a.y} width={b.x - a.x} height={b.y - a.y} fill="#000" />;
              })()
            : null}
          {/* Alarm lambaları nabız gibi atar; mühürden sonra yeşile döner */}
          {[pv(345, 160), pv(1525, 150)].map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r={pl(150)} fill={sealed ? C.green : "#ff2020"} opacity={sealed ? 0.18 : 0.15 + 0.3 * Math.max(0, Math.sin(t * 9))} style={{ filter: "blur(18px)", mixBlendMode: "screen" }} />
          ))}
          {/* Kilit pimleri: kasanın dışından kapıya oturur */}
          {[
            [640, 270, -1, 0],
            [640, 450, -1, 0],
            [640, 630, -1, 0],
            [1180, 270, 1, 0],
            [1180, 450, 1, 0],
            [1180, 630, 1, 0],
            [910, 150, 0, -1],
            [910, 752, 0, 1],
          ].map(([x, y, sx, sy], i) => {
            const at = allPins[i] ?? 4;
            const p = interpolate(t, [at, at + 0.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            const off = (1 - p) * 70;
            const c = pv(x + sx * (40 + off), y + sy * (40 + off));
            const horiz = sx !== 0;
            const w = pl(horiz ? 80 : 34);
            const h = pl(horiz ? 34 : 80);
            return <rect key={i} x={c.x - w / 2} y={c.y - h / 2} width={w} height={h} rx={3} fill={p >= 1 ? C.green : C.amber} opacity={0.9} stroke="#000" strokeWidth={1} />;
          })}
          {/* Mühür anı: beyaz flaş */}
          {t > boom && t < boom + 0.6 ? <rect x={0} y={0} width={1000} height={540} fill="#fff" opacity={0.7 * (1 - (t - boom) / 0.6)} /> : null}
          {sealed ? (
            <text x={500} y={505} textAnchor="middle" fill={C.green} fontSize={30} fontFamily="monospace" fontWeight={700} letterSpacing={6}>
              ANA KAPI · MÜHÜRLENDİ
            </text>
          ) : null}
        </PhotoStage>
      </div>
      <Panel x={1170} y={124} w={710} h={300} title="MÜHÜRLEME" accent={sealed ? C.green : C.amber}>
        <div style={{ textAlign: "center", fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 150, color: sealed ? C.green : C.amber, lineHeight: 1.6 }}>
          {sealed ? <Lock size={120} /> : formatClock(cd)}
        </div>
      </Panel>
      <LogTexts x={1170} y={450} width={710} fontSize={26} />
      <div style={{ position: "absolute", left: 1170, top: 640, display: "grid", gridTemplateColumns: "repeat(5, 134px)", gap: 10 }}>
        {CANDIDATE_ORDER.map((id, i) => (
          <div key={id} style={{ position: "relative" }}>
            <CCTVFeed camera={CANDIDATES[id].camera} width={134} height={76} compact markers={false} noIntroGlitch dim={t > 5 + i * 0.6 ? 1 : 0} />
          </div>
        ))}
      </div>
      <TitleTexts x={1170} width={710} y={830} size={64} />
    </MonitorShell>
  );
};

// ─── S33 · Telsiz ─────────────────────────────────────────
export const RadioOnlyLayout: React.FC = () => {
  const { t, frame } = useScene();
  // Fener sol taraftaki ranzalarda titrek bir şekilde gezinir
  const torchX = 300 + Math.sin(t * 1.3) * 250 + Math.sin(t * 7.1) * 12;
  const noise = (random(`radio-${frame}`) - 0.5) * 0.25;
  return (
    <MonitorShell>
      <div style={{ position: "absolute", left: 40, top: 124, width: 1840, height: 380, overflow: "hidden", background: "#000", border: `1px solid ${C.panelBorder}` }}>
        {/* B2 yatakhanesi: yalnızca fenerin düştüğü yer görünür (ranzalar), koridor karanlıkta kalır */}
        <PhotoStage
          spec={{ photo: "b2_koridor", filter: "nightVision", drift: makeDrift(t, "radio", { k: 1.02, amp: 1.4 }), css: `brightness(${1.1 + noise})` }}
          width={1840}
          height={380}
          plateStyle={{
            maskImage: `radial-gradient(circle 330px at ${torchX}px 210px, #000 0%, rgba(0,0,0,0.55) 55%, transparent 100%)`,
            WebkitMaskImage: `radial-gradient(circle 330px at ${torchX}px 210px, #000 0%, rgba(0,0,0,0.55) 55%, transparent 100%)`,
          }}
        />
        <div style={{ position: "absolute", left: 20, top: 14, color: C.white, fontSize: 20, letterSpacing: 2 }}>
          CAM-B2-KAPI · <span style={{ color: C.red }}>{blink(frame, 30) ? "SİNYAL ZAYIF" : ""}</span>
        </div>
      </div>
      <Panel x={40} y={524} w={1840} h={330} accent={C.amber}>
        <IntercomWaveform width={1840} height={330} big />
      </Panel>
      <LogTexts x={560} y={150} width={800} fontSize={30} />
    </MonitorShell>
  );
};

// ─── S34 / S35 · Final ────────────────────────────────────
export const FinalThermalLayout: React.FC = () => {
  const { scene, t } = useScene();
  const reveal = scene.id === "S34_camb2_reveal";
  const pop = reveal ? interpolate(t, [0, 0.35], [0.2, 1], { extrapolateRight: "clamp", easing: (x) => 1 - (1 - x) ** 3 }) : 1;
  return (
    <MonitorShell>
      {/* Arkada sönük kontrol paneli */}
      <div style={{ position: "absolute", left: 40, top: 124, opacity: 0.3 }}>
        <CCTVFeed camera="CAM-B2-KAPI" width={600} height={340} compact markers={false} noIntroGlitch mode="nightVision" />
      </div>
      <div
        style={{
          position: "absolute",
          left: 160,
          top: 140,
          width: 1600,
          height: 860,
          transform: `scale(${pop})`,
          border: `3px solid ${C.red}`,
          boxShadow: `0 0 60px ${C.red}66`,
          background: "#000",
        }}
      >
        <div style={{ height: 40, background: C.red, color: "#000", fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 24, letterSpacing: 4, display: "flex", alignItems: "center", padding: "0 16px", justifyContent: "space-between" }}>
          <span>CAM-B2 (ALT KAT TERMAL)</span>
          <span>{reveal ? "SİNYAL GERİ GELDİ" : "CANLI"}</span>
        </div>
        <FinalTwistView width={1594} height={814} mode={reveal ? "reveal" : "elevator"} />
      </div>
      <LogTexts x={190} y={780} width={620} fontSize={24} filter={(o) => o.style === "warning"} />
      <TitleTexts y={560} size={140} />
    </MonitorShell>
  );
};

// ─── S36 · Kapanış ────────────────────────────────────────
export const EndCardLayout: React.FC = () => {
  const { scene, t, frame } = useScene();
  const collapseY = interpolate(t, [0, 0.45], [1, 0.004], { extrapolateRight: "clamp" });
  const collapseX = interpolate(t, [0.45, 0.85], [1, 0.003], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const title = scene.onScreenText.find((o) => o.style === "typewriter");
  const cta = scene.onScreenText.find((o) => o.style === "subtitle_cta");
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {t < 0.9 ? (
        <AbsoluteFill style={{ transform: `scale(${collapseX}, ${collapseY})`, filter: "brightness(2)" }}>
          <FinalTwistView width={1920} height={1080} mode="elevator" />
        </AbsoluteFill>
      ) : null}
      {t >= 0.85 && t < 1.2 ? (
        <div style={{ position: "absolute", left: 955, top: 535, width: 10, height: 10, borderRadius: 10, background: "#fff", opacity: 1 - (t - 0.85) / 0.35, boxShadow: "0 0 30px #fff" }} />
      ) : null}
      {title && t >= title.atSecond ? (
        <div style={{ position: "absolute", top: 400, left: 0, right: 0, textAlign: "center", fontFamily: FONT_MONO, fontSize: 72, letterSpacing: 10, color: C.green, textShadow: `0 0 20px ${C.green}` }}>
          {typewriter(title.text, t, title.atSecond, 14)}
          {blink(frame, 30) ? "█" : " "}
        </div>
      ) : null}
      {cta && t >= cta.atSecond ? (
        <div style={{ position: "absolute", top: 560, left: 0, right: 0, textAlign: "center", fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 40, letterSpacing: 4, color: C.white, opacity: ramp(t, cta.atSecond, 0.6) }}>
          {cta.text}
        </div>
      ) : null}
      <div style={{ position: "absolute", bottom: 40, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 30, opacity: t > 2 ? 0.5 : 0, color: C.greenDim, fontFamily: FONT_MONO, fontSize: 18, letterSpacing: 3 }}>
        <span>SIĞINAK-07</span>
        <span>KAPASİTE 50/50</span>
        <span>AÇILIŞA 177 GÜN</span>
        <Biohazard size={20} />
      </div>
      <Subtitles bottom={180} />
      <CRTOverlay intensity={0.8} />
    </AbsoluteFill>
  );
};
