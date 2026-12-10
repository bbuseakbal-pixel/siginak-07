import React from "react";
import { interpolate, random } from "remotion";
import { noise2D } from "@remotion/noise";
import type { CameraId, CameraMode } from "../../data/types";
import { IndoorEnv, OutdoorEnv } from "./Environment";
import { figureColors, thermalColor } from "./palette";
import { BUILDS, Person, personGeometry } from "./Person";
import type { PlateSpec } from "./Photo";
import { renderPhotoContent } from "./PhotoContent";

export interface Anchor {
  x: number;
  y: number;
}

export interface ContentProps {
  camera: CameraId;
  mode: CameraMode;
  sceneId: string;
  t: number;
  frame: number;
}

const pulse = (t: number, times: number[], width = 0.35) =>
  Math.max(0, ...times.map((p) => (t >= p && t < p + width ? Math.sin(((t - p) / width) * Math.PI) : 0)));

/** Kamera içeriğini çizer ve anomali çapalarını (viewBox biriminde) döndürür. */
export const renderCameraContent = (props: ContentProps): { node: React.ReactNode; anchors: Record<string, Anchor>; plate?: PlateSpec } => {
  const photo = props.mode === "static" || props.mode === "offline" ? null : renderPhotoContent(props);
  if (photo) return photo;
  return renderSvgContent(props);
};

/** Fotoğrafı olmayan kameralar için vektör çizim (yedek). */
const renderSvgContent = ({ camera, mode, sceneId, t, frame }: ContentProps): { node: React.ReactNode; anchors: Record<string, Anchor> } => {
  const breathe = (seed: string, speed = 0.8) => (Math.sin(t * speed * Math.PI * 2) + 1) / 2 + noise2D(seed, t, 0) * 0.2;
  const sway = (seed: string, amp = 4) => noise2D(seed, t * 0.35, 1) * amp;
  const isThermal = mode === "thermal";

  switch (camera) {
    // ─── CAM-01 · SELİN ───────────────────────────────
    case "CAM-01": {
      const x = 520 + sway("selin");
      const y = 528;
      const s = 1.06;
      const g = personGeometry();
      const irregular = noise2D("selin-breath", t * 1.6, 0); // düzensiz solunum
      const colors = figureColors(mode, 36.7);
      const neck = { x: x - 13 * s, y: y + (g.shoulderY - 12) * s };
      return {
        anchors: {
          selin_neck_cold: neck,
          selin_wrist_hidden: { x: x + 20 * s, y: y - 215 * s },
          selin_resp_irregular: { x, y: y - 270 * s },
        },
        node: (
          <>
            <OutdoorEnv mode={mode} frame={frame} seed="c1" />
            <Person id="selin" x={x} y={y} s={s} build={BUILDS.coat} colors={colors} armL={14} armR={26} reachR={0.6} breath={irregular} eyes={mode === "nightVision"}>
              {/* Tıbbi çanta (sol el) */}
              <g transform="translate(-120 -170)">
                <rect width={74} height={56} rx={8} fill={isThermal ? thermalColor(6) : mode === "nightVision" ? "#3c8c52" : "#3a3f44"} />
                <rect x={30} y={12} width={14} height={34} fill={isThermal ? thermalColor(8) : "#ff4b4b"} opacity={mode === "normal" ? 0.9 : 0.6} />
                <rect x={20} y={22} width={34} height={14} fill={isThermal ? thermalColor(8) : "#ff4b4b"} opacity={mode === "normal" ? 0.9 : 0.6} />
              </g>
              {/* Palto yakası */}
              <path d={`M -30 ${g.shoulderY - 4} L 0 ${g.shoulderY + 70} L 30 ${g.shoulderY - 4}`} stroke={colors.outline === "transparent" ? "none" : colors.outline} strokeWidth={2} fill="none" opacity={0.6} />
              {isThermal ? (
                <ellipse cx={-13} cy={g.shoulderY - 12} rx={16} ry={21} fill={thermalColor(30.5)} filter="url(#blur-selin)" />
              ) : null}
            </Person>
          </>
        ),
      };
    }

    // ─── CAM-02 · MURAT ───────────────────────────────
    case "CAM-02": {
      const punches = sceneId === "S09_murat_intro" ? [0.2, 1.1, 2.0] : [];
      const p = pulse(t, punches, 0.45);
      const x = 500 + sway("murat", 8);
      const s = 1.12 + p * 0.06;
      const colors = figureColors(mode, 37.6);
      const g = personGeometry();
      const stain = isThermal ? thermalColor(33) : mode === "nightVision" ? "#24532f" : "#5c0b0b";
      const fast = breathe("murat", 1.7);
      return {
        anchors: {
          murat_red_stains: { x: x + 30 * s, y: 528 + (g.hipY - 40) * s },
          murat_no_hemoglobin: { x: x - 40 * s, y: 528 + (g.shoulderY + 70) * s },
          murat_bpm_high: { x, y: 528 + (g.shoulderY + 30) * s },
        },
        node: (
          <>
            <OutdoorEnv mode={mode} frame={frame} seed="c2" />
            <Person id="murat" x={x} y={528} s={s} build={BUILDS.bulky} colors={colors} armL={10} armR={-12 - p * 150} reachR={1 + p * 0.5} breath={fast} eyes={mode === "nightVision"}>
              {/* Tulum askıları */}
              <line x1={-40} y1={g.shoulderY} x2={-30} y2={g.hipY} stroke={colors.outline === "transparent" ? "none" : colors.outline} strokeWidth={3} opacity={0.5} />
              <line x1={40} y1={g.shoulderY} x2={30} y2={g.hipY} stroke={colors.outline === "transparent" ? "none" : colors.outline} strokeWidth={3} opacity={0.5} />
              {/* Koyu kırmızı lekeler (hidrolik yağ) */}
              {Array.from({ length: 9 }).map((_, i) => (
                <ellipse
                  key={i}
                  cx={(random(`ms${i}`) - 0.5) * 130}
                  cy={g.shoulderY + 30 + random(`my${i}`) * 230}
                  rx={10 + random(`mr${i}`) * 18}
                  ry={7 + random(`mq${i}`) * 12}
                  fill={stain}
                  opacity={isThermal ? 0.25 : 0.85}
                />
              ))}
            </Person>
          </>
        ),
      };
    }

    // ─── CAM-03 · TARIK & ELİF ────────────────────────
    case "CAM-03": {
      const approach = sceneId === "S20_zeynep_behavior" ? interpolate(t, [3, 9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
      const tx = 600 + sway("tarik", 2) - approach * 60;
      const ts = 1.08 + approach * 0.12;
      const ex = tx - 150 * ts;
      const grip = sceneId === "S13_tarik_scan" ? pulse(t, [4, 9.5, 14, 20.4], 1.2) : 0;
      const tg = personGeometry(1);
      const eg = personGeometry();
      const ec = 0.64; // çocuk ölçeği
      const shoulder = { x: ex + 32 * ts * ec, y: 528 + eg.shoulderY * ts * ec };
      const tColors = figureColors(mode, 36.5);
      const eColors = figureColors(mode, 37.1);
      const tremble = noise2D("elif", t * 6, 0) * 2.5;
      const radioOn = sceneId === "S14_tarik_signal" && [10.2, 10.8, 11.4].some((b) => t >= b && t < b + 0.18);
      return {
        anchors: {
          tarik_flat_bpm: { x: tx, y: 528 + (tg.shoulderY + 30) * ts },
          elif_high_bpm: { x: ex, y: 528 + (eg.shoulderY + 60) * ts * ec },
          tarik_shoulder_grip: shoulder,
          tarik_radio_signal: { x: tx - 30 * ts, y: 528 + (tg.shoulderY + 55) * ts },
        },
        node: (
          <>
            <OutdoorEnv mode={mode} frame={frame} seed="c3" />
            <Person id="tarik" x={tx} y={528} s={ts} build={BUILDS.jacket} colors={tColors} kneel={1} armL={68} armR={-8} breath={breathe("tarik", 0.25) * 0.4} eyes={mode === "nightVision"}>
              {/* Ceket içi telsiz */}
              <rect x={-44} y={tg.shoulderY + 44} width={18} height={30} rx={3} fill={isThermal ? thermalColor(31) : radioOn ? "#ffffff" : "transparent"} />
            </Person>
            <Person id="elif" x={ex + tremble} y={528} s={ts} build={BUILDS.child} colors={eColors} armL={4} armR={-4} breath={breathe("elif", 2.3)} eyes={mode === "nightVision"} />
            {/* Tarık'ın eli Elif'in omzunda */}
            <ellipse cx={shoulder.x} cy={shoulder.y} rx={20 + grip * 3} ry={13} fill={isThermal ? thermalColor(35 + grip * 3) : tColors.head} stroke={tColors.outline === "transparent" ? "none" : tColors.outline} />
            {isThermal && grip > 0 ? <circle cx={shoulder.x} cy={shoulder.y + 8} r={16 + grip * 10} fill={thermalColor(38.5)} opacity={0.35 * grip} /> : null}
          </>
        ),
      };
    }

    // ─── CAM-04 · HAKAN ───────────────────────────────
    case "CAM-04": {
      const x = 500 + sway("hakan", 1.5);
      const s = 1.08;
      const g = personGeometry();
      const colors = figureColors(mode, 36.6);
      return {
        anchors: {
          hakan_cold_metal: { x: x + 28 * s, y: 528 + (g.shoulderY + 70) * s },
          hakan_too_calm: { x: x - 20 * s, y: 528 + (g.headY + 10) * s },
        },
        node: (
          <>
            <OutdoorEnv mode={mode} frame={frame} seed="c4" />
            <Person id="hakan" x={x} y={528} s={s} build={BUILDS.suit} colors={colors} armL={4} armR={-4} breath={breathe("hakan", 0.22) * 0.4} eyes={mode === "nightVision"}>
              {/* Kravat ve yaka */}
              <path d={`M -24 ${g.shoulderY - 4} L 0 ${g.shoulderY + 60} L 24 ${g.shoulderY - 4}`} fill={isThermal ? "none" : mode === "normal" ? "#c9ced3" : "#bfffd0"} opacity={0.5} />
              <path d={`M -5 ${g.shoulderY + 8} L 5 ${g.shoulderY + 8} L 7 ${g.shoulderY + 110} L 0 ${g.shoulderY + 122} L -7 ${g.shoulderY + 110} Z`} fill={isThermal ? "none" : "#0b0d10"} opacity={0.7} />
              {/* İç cepteki L biçimli soğuk metal */}
              {isThermal ? (
                <path d={`M 14 ${g.shoulderY + 50} h 38 v 14 h -22 v 34 h -16 z`} fill={thermalColor(19.2)} stroke={thermalColor(14)} strokeWidth={2} />
              ) : null}
            </Person>
          </>
        ),
      };
    }

    // ─── CAM-05 · ZEYNEP ──────────────────────────────
    case "CAM-05": {
      const back = sceneId === "S20_zeynep_behavior" ? interpolate(t, [3.5, 9.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
      const x = 470 + sway("zeynep", 3) + back * 150;
      const s = 1.0 - back * 0.1;
      const g = personGeometry();
      const colors = figureColors(mode, 36.4);
      const box = { x: x, y: 528 + (g.shoulderY + 95) * s };
      return {
        anchors: {
          zeynep_box_warm: box,
          zeynep_bpm_honest: { x: x - 10, y: 528 + (g.shoulderY + 20) * s },
          zeynep_avoidance: { x: x - 60, y: 528 + g.headY * s },
          zeynep_pathogen_clear: { x: x + 20, y: 528 + (g.hipY + 40) * s },
        },
        node: (
          <>
            <OutdoorEnv mode={mode} frame={frame} seed="c5" />
            <Person id="zeynep" x={x} y={528} s={s} build={BUILDS.jacket} colors={colors} armL={-34} armR={34} reachR={0.72} look={-0.8} breath={breathe("zeynep", 0.42)} eyes={mode === "nightVision"}>
              {/* Bez sarılı metal kutu */}
              <g transform={`translate(-46 ${g.shoulderY + 70})`}>
                <rect width={92} height={58} rx={6} fill={isThermal ? thermalColor(24) : mode === "nightVision" ? "#2f6e40" : "#454b50"} stroke={isThermal ? thermalColor(26) : "#9fb3a6"} strokeOpacity={0.6} />
                {!isThermal ? <path d="M 0 18 L 92 26 M 0 38 L 92 30" stroke="#9fb3a6" strokeOpacity={0.4} strokeWidth={5} /> : null}
              </g>
            </Person>
          </>
        ),
      };
    }

    // ─── İÇ KAMERALAR ─────────────────────────────────
    case "CAM-B1-FILTRE": {
      if (sceneId === "S24_wrong_selin") {
        // Selin filtre ünitesinin önünde yere çöker; yüzü soğuk
        const fall = interpolate(t, [12, 17], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const colors = figureColors(mode, 36.7 - fall * 3);
        return {
          anchors: {},
          node: (
            <>
              <IndoorEnv mode={mode} variant="filter" frame={frame} />
              <g transform={`rotate(${fall * -70} 560 520)`}>
                <Person id="selin-sim" x={560} y={520} s={0.75} build={BUILDS.coat} colors={colors} kneel={fall} armR={-120 * fall} />
                <ellipse cx={555} cy={520 - 290 * 0.75 + fall * 60} rx={26} ry={30} fill={thermalColor(31 - fall * 6)} opacity={0.4 + fall * 0.6} />
              </g>
              {/* Patojen bulutu */}
              <ellipse cx={500} cy={260} rx={60 + fall * 600} ry={40 + fall * 300} fill="#ff2a6a" opacity={0.32 * fall} style={{ filter: "blur(30px)" }} />
            </>
          ),
        };
      }
      const beam = 0.6 + noise2D("torch", t * 2, 0) * 0.2;
      return {
        anchors: {},
        node: (
          <>
            <IndoorEnv mode={mode} variant="filter" frame={frame} />
            <path d="M 300 300 L 520 230 L 540 330 Z" fill="#eaffef" opacity={0.18 * beam} />
            <Person id="murat-b1" x={290} y={520} s={0.82} build={BUILDS.bulky} colors={figureColors(mode, 37)} armR={-80} eyes={mode === "nightVision"} />
          </>
        ),
      };
    }
    case "CAM-B1-SERA": {
      const open = interpolate(t, [11.5, 13], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const lights = interpolate(t, [14, 15], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      return {
        anchors: {},
        node: (
          <>
            <IndoorEnv mode={mode} variant="greenhouse" frame={frame} />
            <rect x={330} y={150} width={340} height={230} fill="#d04dff" opacity={0.22 * lights} />
            <Person id="zeynep-b1" x={720} y={520} s={0.78} build={BUILDS.jacket} colors={figureColors(mode, 36.4)} armL={-50} armR={40} look={-0.6} />
            <g transform="translate(600 400)">
              <rect width={92} height={40} rx={5} fill="#5a6168" />
              <rect y={-open * 30} width={92} height={10} rx={3} fill="#7a8288" transform={`rotate(${-open * 30} 0 0)`} />
              {open > 0
                ? Array.from({ length: 6 }).map((_, i) => (
                    <circle key={i} cx={14 + i * 13} cy={-6 - random(`steam${i}`) * 30 - (t % 2) * 10} r={6} fill="#ffffff" opacity={0.2 * open} />
                  ))
                : null}
            </g>
          </>
        ),
      };
    }
    case "CAM-B2-KAPI": {
      const doorOpen = interpolate(t, [14.5, 17.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const walk = interpolate(t, [0, 11], [180, 330], { extrapolateRight: "clamp" });
      return {
        anchors: {},
        node: (
          <>
            <IndoorEnv mode={mode} variant="b2door" frame={frame} />
            <rect x={395} y={175} width={210 * doorOpen} height={190} fill="#000" />
            <path d={`M ${walk + 20} 330 L 480 230 L 520 330 Z`} fill="#eaffef" opacity={0.16} />
            <Person id="murat-b2" x={walk} y={530} s={0.9} build={BUILDS.bulky} colors={figureColors(mode, 37)} armR={-70} back />
          </>
        ),
      };
    }
    case "CAM-KONTROL": {
      if (sceneId === "S25_wrong_tarik") {
        const dark = t > 7 ? 1 : 0;
        const open = interpolate(t, [14, 17], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const inflow = interpolate(t, [16, 24], [0, 20], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return {
          anchors: {},
          node: (
            <>
              <IndoorEnv mode={mode} variant="control" frame={frame} />
              <rect x={360} y={180} width={280 * open} height={200} fill="#000" />
              <Person id="tarik-sim" x={330} y={520} s={0.85} build={BUILDS.jacket} colors={figureColors(mode, 36.5)} armR={-110} back />
              {Array.from({ length: Math.floor(inflow) }).map((_, i) => (
                <Person
                  key={i}
                  id={`raider${i}`}
                  x={420 + random(`rx${i}`) * 180 + (inflow - i) * 12}
                  y={380 + Math.min(140, (inflow - i) * 20)}
                  s={0.3 + Math.min(0.5, (inflow - i) * 0.06)}
                  build={BUILDS.slim}
                  colors={figureColors("thermal", 37)}
                />
              ))}
              <rect width={1000} height={540} fill="#000" opacity={dark * 0.55} />
            </>
          ),
        };
      }
      if (sceneId === "S26_wrong_hakan") {
        const enter = interpolate(t, [9.5, 13], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const raise = interpolate(t, [13.5, 14.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return {
          anchors: {},
          node: (
            <>
              <IndoorEnv mode={mode} variant="control" frame={frame} />
              <Person id="hakan-sim" x={500} y={380 + enter * 150} s={0.4 + enter * 0.55} build={BUILDS.suit} colors={figureColors(mode, 36.6)} armR={-90 * raise} opacity={enter}>
                {/* El ucundaki tabanca (kol yatayken el ≈ (216, -320)) */}
                <path d="M 206 -338 h 62 v 16 h -40 v 34 h -22 z" fill={thermalColor(19.2)} stroke={thermalColor(14)} strokeWidth={2} opacity={raise} />
              </Person>
            </>
          ),
        };
      }
      // Boş kontrol odası (sen)
      return {
        anchors: {},
        node: <IndoorEnv mode={mode} variant="control" frame={frame} />,
      };
    }
    default:
      return { anchors: {}, node: <OutdoorEnv mode={mode} frame={frame} seed="x" /> };
  }
};
