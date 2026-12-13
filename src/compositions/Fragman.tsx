import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { noise2D } from "@remotion/noise";
import { renderPhotoContent } from "../components/cctv/PhotoContent";
import { makeDrift, PhotoPlate, PhotoStage, type PhotoName } from "../components/cctv/Photo";
import { VB_H, VB_W } from "../components/cctv/Environment";
import { FinalTwistView } from "../components/FinalTwistView";
import { GlitchLayer } from "../components/Glitch";
import { TIMELINE } from "../data/timeline";
import { SceneProvider } from "../lib/SceneContext";
import { C, FONT_DISPLAY, FONT_MONO } from "../theme";

/**
 * YouTube Shorts fragmanı (1080x1920, 60fps, ~42 sn).
 * Ana videodaki kayıtlı repliklerden kesilmiş kısa cümleler: public/audio/shorts/.
 * Render: npm run shorts
 */
export const FRAGMAN_FPS = 60;
const W = 1080;
const H = 1920;
const s = (sec: number) => Math.round(sec * FRAGMAN_FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ─── Zaman çizelgesi (sn) ──────────────────────────────────
const T = {
  hook: [0, 3.7],
  lie: [3.7, 7.9],
  cands: 7.9,
  grid: [21.3, 25.5],
  b2: [25.5, 32.9],
  lock: [32.9, 38.3],
  end: [38.3, 43.3],
} as const;
export const FRAGMAN_DURATION = s(T.end[1]);

// ─── Ortak parçalar ───────────────────────────────────────
const stroke = (w = 8): React.CSSProperties => ({
  WebkitTextStroke: `${w}px #000`,
  paintOrder: "stroke fill",
  textShadow: "0 6px 0 #000, 0 0 30px rgba(0,0,0,0.9)",
});

const Scan: React.FC = () => (
  <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.2) 0px, rgba(0,0,0,0.2) 2px, transparent 3px, transparent 6px)" }} />
);
const Vignette: React.FC<{ k?: number }> = ({ k = 0.8 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,${k}) 100%)` }} />
);

/** Ortada beliren büyük yazı (yay efektiyle). */
const Big: React.FC<{ children: React.ReactNode; y: number; size?: number; color?: string; delay?: number }> = ({ children, y, size = 120, color = "#fff", delay = 0 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = spring({ frame: f - delay, fps, config: { damping: 12, stiffness: 180 } });
  if (f < delay) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        right: 40,
        top: y,
        textAlign: "center",
        fontFamily: FONT_DISPLAY,
        fontWeight: 700,
        fontSize: size,
        lineHeight: 1.02,
        color,
        transform: `scale(${0.6 + 0.4 * k})`,
        opacity: k,
        ...stroke(size > 90 ? 10 : 7),
      }}
    >
      {children}
    </div>
  );
};

/** Altyazı: sesi kapalı izleyenler için (Shorts'ta çoğunluk). */
const Caption: React.FC<{ text: string; color?: string; y?: number }> = ({ text, color = "#fff", y = 1430 }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 6], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: y, textAlign: "center", opacity: o }}>
      <span
        style={{
          display: "inline",
          fontFamily: FONT_DISPLAY,
          fontWeight: 700,
          fontSize: 58,
          lineHeight: 1.35,
          color,
          background: "rgba(0,0,0,0.72)",
          padding: "4px 18px",
          boxDecorationBreak: "clone",
          WebkitBoxDecorationBreak: "clone",
        }}
      >
        {text}
      </span>
    </div>
  );
};

/** Ses + altyazı birlikte. */
const Line: React.FC<{ at: number; file: string; text: string; dur: number; color?: string; y?: number; vol?: number }> = ({ at, file, text, dur, color, y, vol = 1 }) => (
  <Sequence from={s(at)} durationInFrames={s(dur + 0.25)} layout="none">
    <Audio src={staticFile(`audio/shorts/${file}.wav`)} volume={vol} />
    <Caption text={text} color={color} y={y} />
  </Sequence>
);

const Sfx: React.FC<{ at: number; name: string; vol?: number; dur?: number }> = ({ at, name, vol = 0.7, dur = 6 }) => (
  <Sequence from={s(at)} durationInFrames={s(dur)} layout="none">
    <Audio src={staticFile(`audio/sfx/${name}.wav`)} volume={vol} />
  </Sequence>
);

/** Üst bant: kamera adı, REC, mühürlemeye kalan süre. */
const TopBar: React.FC<{ label: string; color?: string; clockFrom?: number }> = ({ label, color = C.green, clockFrom = 11 * 60 + 59 }) => {
  const f = useCurrentFrame();
  const left = Math.max(0, clockFrom - Math.floor(f / FRAGMAN_FPS) * 7);
  const blink = Math.floor(f / 30) % 2 === 0;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 210, padding: "70px 50px 0", display: "flex", justifyContent: "space-between", fontFamily: FONT_MONO, fontWeight: 700, background: "linear-gradient(rgba(0,0,0,0.85), transparent)" }}>
      <div style={{ fontSize: 40, color, letterSpacing: 3 }}>
        <span style={{ color: C.red, opacity: blink ? 1 : 0.2 }}>● </span>
        {label}
      </div>
      <div style={{ fontSize: 44, color: C.red, letterSpacing: 2 }}>
        {String(Math.floor(left / 60)).padStart(2, "0")}:{String(left % 60).padStart(2, "0")}
      </div>
    </div>
  );
};

// ─── Bölüm 1: kanca ───────────────────────────────────────
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FRAGMAN_FPS;
  const red = 0.35 + 0.35 * Math.max(0, Math.sin(t * 9));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <PhotoStage spec={{ photo: "ana_kapi", filter: "normal", drift: makeDrift(t, "fr-door", { k: 1.05 + t * 0.03 }), css: "brightness(0.55) contrast(1.2)" }} width={W} height={H} />
      <AbsoluteFill style={{ background: C.red, mixBlendMode: "multiply", opacity: red }} />
      <Vignette k={0.9} />
      <Scan />
      <TopBar label="ANA KAPI" color={C.red} />
      <Big y={560} size={150} delay={8}>
        DIŞARIDA
        <br />5 KİŞİ
      </Big>
      <Big y={930} size={150} color={C.amber} delay={s(1.75)}>
        İÇERİDE
        <br />2 YER
      </Big>
      <GlitchLayer amount={t < 0.25 ? 1 - t / 0.25 : 0} seed="fr-hook" />
    </AbsoluteFill>
  );
};

// ─── Bölüm 2: beş kamera, termal geçiş ────────────────────
const CANDS: { cam: "CAM-01" | "CAM-02" | "CAM-03" | "CAM-04" | "CAM-05"; scene: string; photo: PhotoName; name: string; focus: number; anchor: string; clue: React.ReactNode; dur: number }[] = [
  { cam: "CAM-01", scene: "S07_selin_scan", photo: "selin", name: "DR. SELİN", focus: 500, anchor: "selin_neck_cold", clue: <>BOYNU <span style={{ color: C.cyan }}>33.4°C</span><br />NEDEN SOĞUK?</>, dur: 2.4 },
  { cam: "CAM-02", scene: "S10_murat_scan", photo: "murat", name: "MURAT", focus: 450, anchor: "murat_red_stains", clue: <>BU LEKELER<br /><span style={{ color: C.red }}>KAN MI?</span></>, dur: 2.4 },
  { cam: "CAM-03", scene: "S13_tarik_scan", photo: "tarik_elif", name: "TARIK & ELİF", focus: 520, anchor: "tarik_flat_bpm", clue: <>AĞLIYOR…<br />NABZI <span style={{ color: C.green }}>62</span></>, dur: 2.4 },
  { cam: "CAM-04", scene: "S16_hakan_scan", photo: "hakan", name: "HAKAN", focus: 520, anchor: "hakan_cold_metal", clue: <>CEBİNDE<br /><span style={{ color: C.cyan }}>SOĞUK METAL</span></>, dur: 4.4 },
  { cam: "CAM-05", scene: "S19_zeynep_scan", photo: "zeynep", name: "ZEYNEP", focus: 540, anchor: "zeynep_box_warm", clue: <>KUTU <span style={{ color: C.amber }}>+24°C</span><br />İÇİNDE NE VAR?</>, dur: 1.8 },
];

/** Tek aday: önce gece görüşü, sonra termal; ipucu noktası hedef halkasıyla işaretlenir. */
const CandidateShot: React.FC<(typeof CANDS)[number] & { thermalAt: number }> = ({ cam, scene, focus, anchor, clue, name, thermalAt }) => {
  const f = useCurrentFrame();
  const t = f / FRAGMAN_FPS;
  const th = t >= thermalAt;
  const res = renderPhotoContent({ camera: cam, mode: th ? "thermal" : "nightVision", sceneId: scene, t: 4 + t, frame: f })!;
  // Dikey kadraj: görüntü alanı (FRAME_TOP..+FRAME_H) yüksekliğe göre ölçeklenir, kişi ortalanır.
  const FRAME_TOP = 150;
  const FRAME_H = 1560;
  const k = FRAME_H / VB_H;
  const stageW = 1500;
  const left = W / 2 - ((focus - VB_W / 2) * k + stageW / 2);
  const zoom = 1 + t * 0.02;
  const a = res.anchors[anchor];
  const ring = interpolate(t, [thermalAt + 0.1, thermalAt + 0.45], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      {/* Arka plan: aynı görüntünün bulanık, büyütülmüş kopyası → ekranın tamamı dolu */}
      <AbsoluteFill style={{ filter: "blur(28px) brightness(0.45)", transform: "scale(1.15)" }}>
        <PhotoPlate spec={res.plate} width={W} height={H} />
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, top: FRAME_TOP, width: W, height: FRAME_H, overflow: "hidden", borderTop: `3px solid ${th ? C.amber : C.green}`, borderBottom: `3px solid ${th ? C.amber : C.green}` }}>
        <div style={{ position: "absolute", left, top: 0, width: stageW, height: FRAME_H, transform: `scale(${zoom})`, transformOrigin: `${W / 2 - left}px 40%` }}>
          <PhotoStage spec={res.plate} width={stageW} height={FRAME_H}>
            {res.node}
          </PhotoStage>
          {a && th ? (
            <svg width={stageW} height={FRAME_H} viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", inset: 0 }}>
              <circle cx={a.x} cy={a.y} r={14 + 30 * (1 - ring)} fill="none" stroke={C.red} strokeWidth={2} opacity={ring} />
              <circle cx={a.x} cy={a.y} r={2.5} fill={C.red} opacity={ring} />
            </svg>
          ) : null}
        </div>
        <Vignette k={0.6} />
      </div>
      <Scan />
      <TopBar label={`${cam} · ${th ? "TERMAL" : "GECE GÖRÜŞÜ"}`} color={th ? C.amber : C.green} />
      <div style={{ position: "absolute", left: 50, top: 215, fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 64, color: "#fff", ...stroke(6) }}>{name}</div>
      {th ? (
        <Sequence from={s(thermalAt)} layout="none">
          <Big y={1180} size={96}>
            {clue}
          </Big>
        </Sequence>
      ) : null}
      <AbsoluteFill style={{ background: "#fff", opacity: interpolate(t, [thermalAt - 0.02, thermalAt, thermalAt + 0.15], [0, 0.55, 0], clamp) }} />
      <GlitchLayer amount={t < 0.12 ? 1 - t / 0.12 : 0} seed={`fr-${cam}`} staticNoise={false} />
    </AbsoluteFill>
  );
};

/** Beş kameralık ızgara (gece görüşü → termal). */
const Grid: React.FC<{ thermal?: boolean; question?: boolean; countdown?: boolean }> = ({ thermal, question, countdown }) => {
  const f = useCurrentFrame();
  const t = f / FRAGMAN_FPS;
  const cell = (i: number) => {
    const c = CANDS[i];
    const res = renderPhotoContent({ camera: c.cam, mode: thermal ? "thermal" : "nightVision", sceneId: c.scene, t: 4 + t, frame: f })!;
    return res.plate;
  };
  // 2 + 1 + 2 düzeni, ortadaki büyük
  const boxes = [
    { x: 30, y: 200, w: 495, h: 430 },
    { x: 555, y: 200, w: 495, h: 430 },
    { x: 30, y: 655, w: 1020, h: 470 },
    { x: 30, y: 1150, w: 495, h: 430 },
    { x: 555, y: 1150, w: 495, h: 430 },
  ];
  const order = [0, 1, 2, 3, 4];
  const left = countdown ? Math.max(1, 5 - Math.floor(t * 1.25)) : null;
  return (
    <AbsoluteFill style={{ background: "#020504" }}>
      {order.map((ci, i) => {
        const b = boxes[i];
        const pop = interpolate(f, [i * 3, i * 3 + 8], [0, 1], clamp);
        return (
          <div key={ci} style={{ position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, overflow: "hidden", border: `3px solid ${thermal ? C.amber : C.green}`, opacity: pop, transform: `scale(${0.9 + 0.1 * pop})` }}>
            <PhotoPlate spec={{ ...cell(ci), drift: { ...cell(ci).drift, k: 1.15 } }} width={b.w - 6} height={b.h - 6} />
            <div style={{ position: "absolute", left: 10, bottom: 6, fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 36, color: "#fff", ...stroke(5) }}>{CANDS[ci].name}</div>
            <div style={{ position: "absolute", left: 10, top: 6, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 24, color: "#fff" }}>{CANDS[ci].cam}</div>
          </div>
        );
      })}
      <Scan />
      <TopBar label="5 KAMERA · 5 HİKÂYE" color={thermal ? C.amber : C.green} />
      {question ? (
        <>
          <AbsoluteFill style={{ background: "rgba(0,0,0,0.45)" }} />
          <Big y={440} size={150}>
            KİMİ
            <br />
            <span style={{ color: C.amber }}>SEÇERSİN?</span>
          </Big>
          {left ? (
            <div style={{ position: "absolute", left: 0, right: 0, top: 830, textAlign: "center", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 230, color: C.red, ...stroke(8) }}>{left}</div>
          ) : null}
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// ─── Bölüm 3: B2 ─────────────────────────────────────────
const B2: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FRAGMAN_FPS;
  const scene = TIMELINE.find((x) => x.id === "S34_camb2_reveal")!;
  const flicker = noise2D("fr-b2", t * 6, 0) > 0.55 ? 0.35 : 0;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {/* Siluetler 4,5. saniyeden itibaren hızla belirir */}
      <Sequence from={-s(7)} layout="none">
        <SceneProvider scene={scene}>
          <AbsoluteFill style={{ transform: `scale(${1.02 + t * 0.012})` }}>
            <FinalTwistView width={W} height={H} mode="reveal" />
          </AbsoluteFill>
        </SceneProvider>
      </Sequence>
      <AbsoluteFill style={{ background: "#000", opacity: flicker }} />
      <Vignette k={0.7} />
      <Scan />
      <TopBar label="CAM-B2 · GÜN 3" color={C.violet} />
      <Sequence from={s(0.3)} layout="none">
        <Big y={330} size={92} color={C.violet}>
          ALT KAT · SEKTÖR B2
        </Big>
      </Sequence>
      <GlitchLayer amount={t < 0.4 ? 1 - t / 0.4 : flicker} seed="fr-b2g" />
    </AbsoluteFill>
  );
};

// ─── Bölüm 4: kilit + son kart ────────────────────────────
const Lock: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FRAGMAN_FPS;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <PhotoStage spec={{ photo: "ana_kapi", filter: "normal", drift: makeDrift(t, "fr-lock", { k: 1.15 - t * 0.02 }), css: "brightness(0.3) saturate(0.4)" }} width={W} height={H} />
      <Vignette k={0.95} />
      <Scan />
      <Sequence from={s(2.6)} layout="none">
        <Big y={560} size={130}>
          İÇERİDE
          <br />
          <span style={{ color: C.red }}>KİMİ</span>
          <br />
          KİLİTLEDİN?
        </Big>
      </Sequence>
    </AbsoluteFill>
  );
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FRAGMAN_FPS;
  const beat = 1 + 0.06 * Math.max(0, Math.sin(t * 6));
  const photos: PhotoName[] = ["selin", "murat", "tarik_elif", "hakan", "zeynep"];
  return (
    <AbsoluteFill style={{ background: "#020504" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 260, height: 520, display: "flex", gap: 6, padding: "0 20px", opacity: 0.55 }}>
        {photos.map((p) => (
          <div key={p} style={{ position: "relative", flex: 1, overflow: "hidden" }}>
            <PhotoPlate spec={{ photo: p, filter: "nightVision", drift: { k: 1.1, dx: 0, dy: 12, cx: 500, cy: 200 } }} width={204} height={520} />
          </div>
        ))}
      </div>
      <AbsoluteFill style={{ background: "linear-gradient(transparent 30%, #020504 48%)" }} />
      <Scan />
      <Big y={300} size={70} color={C.red}>
        ● KAYIT SONU
      </Big>
      <Big y={830} size={112} delay={4}>
        CEVAP
        <br />
        <span style={{ color: C.amber }}>TAM VİDEODA</span>
      </Big>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1170, textAlign: "center", fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 46, color: C.white, lineHeight: 1.25 }}>
        Sığınak Kapısındaki
        <br />
        Son Nöbetçi Sensin
      </div>
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 1340,
          transform: `translateX(-50%) scale(${beat})`,
          padding: "14px 44px",
          background: C.red,
          color: "#fff",
          fontFamily: FONT_DISPLAY,
          fontWeight: 700,
          fontSize: 60,
          whiteSpace: "nowrap",
          boxShadow: `0 0 40px ${C.red}88`,
        }}
      >
        ▶ KANALDA İZLE
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1490, textAlign: "center", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 40, color: C.green, letterSpacing: 2 }}>Ya Olsaydı?</div>
    </AbsoluteFill>
  );
};

// ─── Kurgu ────────────────────────────────────────────────
export const Fragman: React.FC = () => {
  let at = T.cands;
  const shots = CANDS.map((c) => {
    const from = at;
    at += c.dur;
    return { ...c, from };
  });
  const SHOUTS: Record<string, [string, string, number]> = {
    "CAM-01": ["S21_2", "Lütfen!", 1.06],
    "CAM-02": ["S21_3", "Açın şunu!", 1.88],
    "CAM-03": ["S21_4", "Çocuk burada!", 1.56],
  };
  const thermalAt = (c: (typeof shots)[number]) => (c.cam === "CAM-04" ? 0.5 : c.cam === "CAM-05" ? 0.35 : 1.0);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {/* Görüntü */}
      <Sequence from={s(T.hook[0])} durationInFrames={s(T.hook[1] - T.hook[0])}>
        <Hook />
      </Sequence>
      <Sequence from={s(T.lie[0])} durationInFrames={s(2.1)}>
        <Grid />
      </Sequence>
      <Sequence from={s(T.lie[0] + 2.1)} durationInFrames={s(T.lie[1] - T.lie[0] - 2.1)}>
        <Grid thermal />
      </Sequence>
      {shots.map((c) => (
        <Sequence key={c.cam} from={s(c.from)} durationInFrames={s(c.dur)}>
          <CandidateShot {...c} thermalAt={thermalAt(c)} />
        </Sequence>
      ))}
      <Sequence from={s(T.grid[0])} durationInFrames={s(T.grid[1] - T.grid[0])}>
        <Grid thermal question countdown />
      </Sequence>
      <Sequence from={s(T.b2[0])} durationInFrames={s(T.b2[1] - T.b2[0])}>
        <B2 />
      </Sequence>
      <Sequence from={s(T.lock[0])} durationInFrames={s(T.lock[1] - T.lock[0])}>
        <Lock />
      </Sequence>
      <Sequence from={s(T.end[0])} durationInFrames={s(T.end[1] - T.end[0])}>
        <EndCard />
      </Sequence>

      {/* Müzik */}
      <Sequence from={0} durationInFrames={s(T.b2[0])} layout="none">
        <Audio src={staticFile("audio/music/pulse_tension.mp3")} volume={(f) => 0.45 * interpolate(f, [0, 20, s(T.b2[0]) - 15, s(T.b2[0])], [0, 1, 1, 0], clamp)} />
      </Sequence>
      <Sequence from={s(T.b2[0])} durationInFrames={s(T.end[1] - T.b2[0])} layout="none">
        <Audio src={staticFile("audio/music/drone_low.mp3")} volume={(f) => 0.55 * interpolate(f, [0, 30, s(T.end[1] - T.b2[0]) - 40, s(T.end[1] - T.b2[0])], [0, 1, 1, 0], clamp)} />
      </Sequence>

      {/* Efektler */}
      <Sfx at={0} name="glitch_hard" vol={0.6} />
      <Sfx at={0.05} name="alarm_two_tone" vol={0.35} dur={3.6} />
      <Sfx at={0.15} name="sub_hit" vol={0.8} />
      <Sfx at={1.9} name="sub_hit" vol={0.8} />
      <Sfx at={T.lie[0]} name="static_burst" vol={0.5} />
      <Sfx at={T.lie[0] + 2.05} name="thermal_sweep" vol={0.7} />
      {shots.map((c) => (
        <React.Fragment key={c.cam}>
          <Sfx at={c.from} name="static_burst" vol={0.35} dur={0.6} />
          <Sfx at={c.from + thermalAt(c)} name="thermal_sweep" vol={0.45} dur={1.2} />
          <Sfx at={c.from + thermalAt(c) + 0.1} name="metal_tonk_deep" vol={0.55} dur={2} />
        </React.Fragment>
      ))}
      {[0, 0.8, 1.6, 2.4, 3.2].map((d) => (
        <Sfx key={d} at={T.grid[0] + 0.2 + d} name="clock_tick" vol={0.8} dur={0.5} />
      ))}
      <Sfx at={T.grid[0]} name="heartbeat_fast" vol={0.55} dur={4.2} />
      <Sfx at={T.b2[0]} name="glitch_hard" vol={0.7} />
      <Sfx at={T.b2[0] + 0.2} name="thermal_sweep_slow" vol={0.6} />
      <Sfx at={T.b2[0] + 3.0} name="radio_static" vol={0.3} dur={3.8} />
      <Sfx at={T.lock[0]} name="door_hydraulic_close" vol={0.7} />
      <Sfx at={T.lock[0] + 2.6} name="boom_deep" vol={0.9} />
      <Sfx at={T.end[0]} name="sub_hit" vol={0.7} />

      {/* Replikler (ana videodaki kayıtlardan) */}
      <Line at={0.25} file="a_bes_kisi" text="Dışarıda beş kişi var. İçeride sadece iki yer." dur={3.05} y={1420} />
      <Line at={T.lie[0] + 0.15} file="b_yalan" text="Her biri sana yalan söyleyebilir." dur={1.75} y={1610} />
      <Line at={T.lie[0] + 2.1} file="c_termal" text="Ama termal kamera yalan söylemez." dur={2.0} y={1610} />
      {shots.map((c) =>
        SHOUTS[c.cam] ? (
          <Line key={c.cam} at={c.from + 0.1} file={SHOUTS[c.cam][0]} text={SHOUTS[c.cam][1]} dur={SHOUTS[c.cam][2]} y={1430} vol={0.9} color={C.amber} />
        ) : null,
      )}
      <Line at={shots[3].from + 0.5} file="S16_2" text="[SİSTEM] Tanımlanamayan nesne. Yoğunluk: metal." dur={3.75} y={1430} color={C.cyan} />
      <Line at={T.grid[0] + 0.3} file="e_hangisi" text="Hangisi yalan, hangisi gerçek?" dur={2.15} y={1610} />
      <Line at={T.b2[0] + 0.5} file="S34_1" text="[SİSTEM] CAM-B2. Sinyal geri geldi." dur={2.62} y={1430} color={C.cyan} />
      <Line at={T.b2[0] + 3.3} file="f_kirkyedi" text="Kırk yedi kişi nerede?! Söyle bana, kırk yedi kişi nerede?!" dur={3.66} y={1430} color={C.amber} />
      <Line at={T.lock[0] + 0.3} file="S36_2" text="Kapıyı sen kapattın. Şimdi soru şu: içeride kimi kilitledin?" dur={4.68} y={1430} />
    </AbsoluteFill>
  );
};
