import React from "react";
import { interpolate, random } from "remotion";
import { noise2D } from "@remotion/noise";
import type { Anchor, ContentProps } from "./CameraContent";
import { thermalColor } from "./palette";
import { ThermalFigure, type Blob, type Drift, driftPoint, driftTransform, HeatBlobs, makeDrift, pl, plateFilter, type PlateSpec, pv } from "./Photo";

export interface PhotoContentResult {
  node: React.ReactNode;
  anchors: Record<string, Anchor>;
  plate: PlateSpec;
}

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const pulse = (t: number, times: number[], width = 0.35) =>
  Math.max(0, ...times.map((p) => (t >= p && t < p + width ? Math.sin(((t - p) / width) * Math.PI) : 0)));

/** Fotoğraf koordinatlarındaki çapaları kaymaya göre viewBox'a çevirir. */
const anchorsOf = (pts: Record<string, [number, number]>, d: Drift) =>
  Object.fromEntries(Object.entries(pts).map(([k, [x, y]]) => [k, driftPoint(pv(x, y), d)]));

const Overlay: React.FC<{ d: Drift; children: React.ReactNode }> = ({ d, children }) => <g transform={driftTransform(d)}>{children}</g>;

/** Kapı kanadı: ortadan iki yana açılan karanlık boşluk (fotoğraf koordinatı). */
const DoorGap: React.FC<{ open: number; fill?: string }> = ({ open, fill = "#000" }) => {
  if (open <= 0) return null;
  const a = pv(910 - 270 * open, 150);
  const b = pv(910 + 270 * open, 752);
  return (
    <g>
      <rect x={a.x} y={a.y} width={b.x - a.x} height={b.y - a.y} fill={fill} />
      <rect x={a.x - 4} y={a.y} width={4} height={b.y - a.y} fill="#9aa" opacity={0.35} />
      <rect x={b.x} y={a.y} width={4} height={b.y - a.y} fill="#9aa" opacity={0.35} />
    </g>
  );
};

// ─── Aday gövde ısı haritaları (fotoğraf pikseli) ──────────
const SELIN: Blob[] = [
  { x: 830, y: 470, rx: 175, ry: 215, c: 34.2 },
  { x: 990, y: 560, rx: 42, ry: 115, c: 33, rot: -8 },
  { x: 1005, y: 665, rx: 26, ry: 28, c: 33.6 },
  { x: 765, y: 600, rx: 48, ry: 70, c: 32.2 },
  { x: 860, y: 810, rx: 85, ry: 135, c: 30.6 },
  { x: 822, y: 228, rx: 62, ry: 82, c: 37.4 },
];
const MURAT: Blob[] = [
  { x: 855, y: 530, rx: 245, ry: 255, c: 35.8 },
  { x: 590, y: 610, rx: 55, ry: 150, c: 34.2, rot: 8 },
  { x: 1050, y: 610, rx: 55, ry: 140, c: 34.2, rot: -10 },
  { x: 830, y: 850, rx: 150, ry: 110, c: 31.8 },
  { x: 915, y: 245, rx: 95, ry: 115, c: 38.3 },
];
const HAKAN: Blob[] = [
  { x: 865, y: 490, rx: 160, ry: 265, c: 32.4 },
  { x: 830, y: 290, rx: 34, ry: 28, c: 35.4 },
  { x: 705, y: 560, rx: 28, ry: 36, c: 33 },
  { x: 1018, y: 645, rx: 28, ry: 32, c: 33.4 },
  { x: 865, y: 855, rx: 80, ry: 60, c: 30 },
  { x: 832, y: 205, rx: 62, ry: 80, c: 37 },
];
const ZEYNEP: Blob[] = [
  { x: 790, y: 615, rx: 140, ry: 195, c: 34 },
  { x: 785, y: 860, rx: 75, ry: 80, c: 31 },
  { x: 850, y: 400, rx: 36, ry: 30, c: 35.5 },
  { x: 843, y: 330, rx: 58, ry: 78, c: 37 },
  { x: 935, y: 600, rx: 42, ry: 30, c: 33.4 },
];

export const renderPhotoContent = ({ camera, mode, sceneId, t }: ContentProps): PhotoContentResult | null => {
  const th = mode === "thermal";
  const filter = plateFilter(mode);

  switch (camera) {
    // ─── CAM-01 · SELİN ───────────────────────────────
    case "CAM-01": {
      const d = makeDrift(t, "selin");
      const breath = 1 + noise2D("selin-breath", t * 1.6, 0) * 0.035;
      const blobs = SELIN.map((b, i) => (i === 0 ? { ...b, rx: b.rx * breath, ry: b.ry * breath } : b));
      return {
        plate: { photo: "selin", filter, drift: d, heat: th ? blobs : undefined },
        anchors: anchorsOf({ selin_neck_cold: [838, 312], selin_wrist_hidden: [762, 628], selin_resp_irregular: [860, 430] }, d),
        node: th ? (
          <Overlay d={d}>
            {/* Boyun sol bölgede soğuk nokta */}
            <HeatBlobs id="selin-neck" blobs={[{ x: 838, y: 312, rx: 30, ry: 34, c: 25.5, core: false }]} blur={5} opacity={0.95} />
            {/* Çanta (soğuk) */}
            <HeatBlobs id="selin-bag" blobs={[{ x: 1010, y: 785, rx: 60, ry: 95, c: 7, core: false }]} blur={6} opacity={0.85} />
          </Overlay>
        ) : null,
      };
    }

    // ─── CAM-02 · MURAT ───────────────────────────────
    case "CAM-02": {
      const punch = sceneId === "S09_murat_intro" ? pulse(t, [0.2, 1.1, 2.0], 0.45) : 0;
      const d = makeDrift(t, "murat", { k: 1.04 + punch * 0.05 });
      return {
        plate: { photo: "murat", filter, drift: d, css: punch ? `brightness(${1 + punch * 0.35})` : undefined, heat: th ? MURAT : undefined },
        anchors: anchorsOf({ murat_red_stains: [585, 560], murat_no_hemoglobin: [690, 640], murat_bpm_high: [880, 440] }, d),
        node: th ? (
          <Overlay d={d}>
            <HeatBlobs id="murat-tools" blobs={[{ x: 1000, y: 822, rx: 26, ry: 24, c: 40, core: false }, { x: 625, y: 800, rx: 22, ry: 95, c: 10, core: false, rot: -8 }]} blur={5} opacity={1} />
          </Overlay>
        ) : null,
      };
    }

    // ─── CAM-03 · TARIK & ELİF ────────────────────────
    case "CAM-03": {
      const approach = sceneId === "S20_zeynep_behavior" ? interpolate(t, [3, 9], [0, 1], clamp) : 0;
      const p0 = pv(800, 600);
      const d = makeDrift(t, "tarik", { k: 1.04 + approach * 0.14, cx: p0.x, cy: p0.y, amp: 0.6 });
      const grip = sceneId === "S13_tarik_scan" ? pulse(t, [4, 9.5, 14, 20.4], 1.2) : 0;
      const radioOn = sceneId === "S14_tarik_signal" && [10.2, 10.8, 11.4].some((b) => t >= b && t < b + 0.18);
      const tremble = noise2D("elif", t * 6, 0) * 4;
      const radio = pv(1062, 478);
      return {
        plate: {
          photo: "tarik_elif",
          filter,
          drift: d,
          heat: th
            ? [
                { x: 950, y: 540, rx: 215, ry: 300, c: 34 },
                { x: 690, y: 560, rx: 110, ry: 55, c: 32.4, rot: 35 },
                { x: 960, y: 880, rx: 80, ry: 70, c: 31 },
                { x: 935, y: 232, rx: 78, ry: 100, c: 36.8 },
                { x: 700 + tremble, y: 830, rx: 150, ry: 120, c: 34.6 },
                { x: 705 + tremble, y: 640, rx: 72, ry: 90, c: 37.7 },
              ]
            : undefined,
        },
        anchors: anchorsOf({ tarik_flat_bpm: [960, 400], elif_high_bpm: [700, 760], tarik_shoulder_grip: [592, 680], tarik_radio_signal: [1062, 478] }, d),
        node: (
          <Overlay d={d}>
            {th ? (
              <>
                {grip > 0.02 ? <HeatBlobs id="tarik-hand" blobs={[{ x: 592, y: 680, rx: 40 + grip * 10, ry: 30 + grip * 8, c: 36 + grip * 2.5, core: false }]} blur={10} opacity={0.75 * grip} /> : null}
                <HeatBlobs id="tarik-radio" blobs={[{ x: 1062, y: 478, rx: 18, ry: 30, c: 30, core: false }]} blur={3} opacity={1} />
              </>
            ) : null}
            {radioOn ? <circle cx={radio.x} cy={radio.y} r={pl(26)} fill="#ffffff" opacity={0.9} style={{ filter: "blur(3px)" }} /> : null}
          </Overlay>
        ),
      };
    }

    // ─── CAM-04 · HAKAN ───────────────────────────────
    case "CAM-04": {
      const d = makeDrift(t, "hakan", { amp: 0.4 });
      const gun = pv(905, 440);
      return {
        plate: { photo: "hakan", filter, drift: d, heat: th ? HAKAN : undefined },
        anchors: anchorsOf({ hakan_cold_metal: [905, 440], hakan_too_calm: [835, 215] }, d),
        node: th ? (
          <Overlay d={d}>
            <HeatBlobs id="hakan-case" blobs={[{ x: 1022, y: 745, rx: 48, ry: 112, c: 10, core: false }]} blur={4} opacity={1} />
            {/* İç cepteki L biçimli soğuk metal */}
            <path
              d={`M ${gun.x - 18} ${gun.y - 14} h 40 v 12 h -24 v 30 h -16 z`}
              fill={thermalColor(19.2)}
              stroke={thermalColor(14)}
              strokeWidth={2}
              style={{ filter: "blur(1.2px)" }}
            />
          </Overlay>
        ) : null,
      };
    }

    // ─── CAM-05 · ZEYNEP ──────────────────────────────
    case "CAM-05": {
      const back = sceneId === "S20_zeynep_behavior" ? interpolate(t, [3.5, 9.5], [0, 1], clamp) : 0;
      const p0 = pv(800, 500);
      const d = makeDrift(t, "zeynep", { k: 1.04 + back * 0.08, dx: -back * 40, cx: p0.x, cy: p0.y });
      return {
        plate: { photo: "zeynep", filter, drift: d, heat: th ? ZEYNEP : undefined },
        anchors: anchorsOf({ zeynep_box_warm: [945, 578], zeynep_bpm_honest: [780, 520], zeynep_avoidance: [850, 330], zeynep_pathogen_clear: [790, 720] }, d),
        node: th ? (
          <Overlay d={d}>
            <HeatBlobs id="zeynep-pack" blobs={[{ x: 650, y: 540, rx: 60, ry: 130, c: 17, core: false }]} blur={7} opacity={0.75} />
            <HeatBlobs id="zeynep-box" blobs={[{ x: 945, y: 578, rx: 40, ry: 62, c: 24, core: false }]} blur={4} opacity={1} />
          </Overlay>
        ) : null,
      };
    }

    // ─── Simülasyonlar ve iç kameralar ────────────────
    case "CAM-B1-FILTRE": {
      if (sceneId === "S24_wrong_selin") {
        // Gün 24: Selin'in vücudu soğuyor, boyundaki soğuk bölge yayılıyor, patojen bulutu odaya dağılıyor.
        const fall = interpolate(t, [12, 17], [0, 1], clamp);
        const spread = interpolate(t, [2, 17], [0, 1], clamp);
        const d = makeDrift(t, "selin-sim", { k: 1.04 + fall * 0.1, dy: fall * 20 });
        const cloud = pv(830, 380);
        return {
          plate: { photo: "selin", filter: "thermal", drift: d, heat: SELIN, heatOpacity: 1 - fall * 0.75 },
          anchors: {},
          node: (
            <Overlay d={d}>
              <HeatBlobs id="selin-sim-neck" blobs={[{ x: 838, y: 312, rx: 30 + spread * 90, ry: 34 + spread * 120, c: 30.2 - spread * 4, core: false }]} blur={8 + spread * 10} opacity={1} />
              <ellipse cx={cloud.x} cy={cloud.y} rx={40 + spread * 520} ry={30 + spread * 260} fill="#ff2a6a" opacity={0.26 * spread} style={{ filter: "blur(30px)" }} />
            </Overlay>
          ),
        };
      }
      if (sceneId === "S29_day1_murat") {
        // Gün 1: Murat filtreyi elle onarıyor (fener + anahtar yakın plan).
        const p0 = pv(820, 700);
        const d = makeDrift(t, "murat-b1", { k: 1.18, cx: p0.x, cy: p0.y, amp: 0.7 });
        const torch = pv(1000, 822);
        const flick = 0.7 + noise2D("torch", t * 3, 0) * 0.3;
        return {
          plate: { photo: "murat", filter, drift: d },
          anchors: {},
          node: (
            <Overlay d={d}>
              <circle cx={torch.x} cy={torch.y} r={pl(90)} fill="#eaffef" opacity={0.18 * flick} style={{ filter: "blur(12px)" }} />
            </Overlay>
          ),
        };
      }
      return null;
    }
    case "CAM-B1-SERA": {
      if (sceneId !== "S30_day2_zeynep") return null;
      const open = interpolate(t, [11.5, 13], [0, 1], clamp);
      const lights = interpolate(t, [14, 15], [0, 1], clamp);
      const p0 = pv(900, 560);
      const d = makeDrift(t, "zeynep-b1", { k: 1.1 + open * 0.06, cx: p0.x, cy: p0.y, amp: 0.6 });
      const can = pv(945, 540);
      return {
        plate: { photo: "zeynep", filter, drift: d },
        anchors: {},
        node: (
          <Overlay d={d}>
            {open > 0
              ? Array.from({ length: 7 }).map((_, i) => (
                  <circle key={i} cx={can.x - 18 + i * 6} cy={can.y - 10 - random(`steam${i}`) * 40 - ((t * 0.7 + i * 0.13) % 1) * 30} r={7} fill="#ffffff" opacity={0.22 * open} style={{ filter: "blur(4px)" }} />
                ))
              : null}
            <circle cx={can.x} cy={can.y + 20} r={pl(80)} fill="#ffe9b0" opacity={0.2 * open} style={{ filter: "blur(14px)" }} />
            <rect x={-50} y={-50} width={1100} height={640} fill="#c63cff" opacity={0.26 * lights} style={{ mixBlendMode: "screen" }} />
          </Overlay>
        ),
      };
    }
    case "CAM-B2-KAPI": {
      // B1 → B2 güvenlik kapısı (ana kapı görseli, gece görüşü)
      const doorOpen = sceneId === "S32_day3_b2" ? interpolate(t, [14.5, 17.5], [0, 1], clamp) : 0;
      const walk = sceneId === "S32_day3_b2" ? interpolate(t, [0, 11], [150, 330], { extrapolateRight: "clamp" }) : 150;
      const d = makeDrift(t, "b2kapi", { amp: 0.5 });
      return {
        plate: { photo: "ana_kapi", filter: mode === "normal" ? "normal" : "nightVision", drift: d },
        anchors: {},
        node: (
          <Overlay d={d}>
            <DoorGap open={doorOpen} />
            {sceneId === "S32_day3_b2" ? (
              // Murat'ın feneri: kameranın altından kapıya doğru süpürür
              <path
                d={`M ${walk} 560 L ${walk + 260 + Math.sin(t * 1.7) * 40} ${250 + Math.sin(t * 1.1) * 30} L ${walk + 330 + Math.sin(t * 1.7) * 40} ${360 + Math.sin(t * 1.1) * 30} Z`}
                fill="#eaffef"
                opacity={0.16 + noise2D("b2torch", t * 3, 0) * 0.04}
                style={{ filter: "blur(10px)" }}
              />
            ) : null}
          </Overlay>
        ),
      };
    }
    case "CAM-KONTROL": {
      if (sceneId === "S26_wrong_hakan") {
        // Gün 14: Hakan kontrol odasına yürür, iç cepteki silah ele geçer.
        const enter = interpolate(t, [9.5, 13], [0, 1], clamp);
        const raise = interpolate(t, [13.5, 14.5], [0, 1], clamp);
        const p0 = pv(880, 480);
        const d = makeDrift(t, "hakan-sim", { k: 1.02 + enter * 0.1, cx: p0.x, cy: p0.y, amp: 0.4 });
        const pocket = pv(905, 440);
        const hand = pv(1018, 640);
        const gx = pocket.x + (hand.x - pocket.x) * raise;
        const gy = pocket.y + (hand.y - pocket.y) * raise;
        const gs = 1 + raise * 0.35;
        return {
          plate: { photo: "hakan", filter: "thermal", drift: d, heat: HAKAN },
          anchors: {},
          node: (
            <Overlay d={d}>
              <path
                d={`M ${gx - 18 * gs} ${gy - 14 * gs} h ${40 * gs} v ${12 * gs} h ${-24 * gs} v ${30 * gs} h ${-16 * gs} z`}
                fill={thermalColor(19.2)}
                stroke={thermalColor(raise > 0.5 ? 38 : 14)}
                strokeWidth={2}
              />
            </Overlay>
          ),
        };
      }
      if (sceneId === "S25_wrong_tarik") {
        // Gece 1: ışıklar söner, Tarık ana kapıyı açar, sıcak siluetler içeri akar.
        const dark = t > 7 ? 1 : 0;
        const open = interpolate(t, [14, 17], [0, 1], clamp);
        const inflow = interpolate(t, [16, 24], [0, 20], clamp);
        const d = makeDrift(t, "s25", { amp: 0.5 });
        const door = pv(910, 752);
        return {
          plate: { photo: "ana_kapi", filter, drift: d, css: dark ? "brightness(0.45)" : undefined },
          anchors: {},
          node: (
            <Overlay d={d}>
              <DoorGap open={open} />
              {/* Kapının ardından akan sıcak imzalar */}
              {Array.from({ length: Math.floor(inflow) }).map((_, i) => {
                const k = Math.min(1, (inflow - i) * 0.1);
                return (
                  <ThermalFigure
                    key={i}
                    x={door.x + (random(`rx${i}`) - 0.5) * 300 * (0.3 + k)}
                    y={door.y - 40 + k * (90 + random(`ry${i}`) * 40)}
                    h={70 + k * 150}
                    c={37}
                    opacity={Math.min(1, (inflow - i) * 0.8)}
                  />
                );
              })}
              {/* Kapıyı açan: kolu çeviren tek sıcak siluet */}
              {t > 9 ? <ThermalFigure x={door.x - 210} y={door.y + 40} h={250} c={36.5} opacity={interpolate(t, [9, 10.5], [0, 0.9], clamp)} /> : null}
            </Overlay>
          ),
        };
      }
      // Ana kapı (S02, S31)
      const d = makeDrift(t, "kontrol", { amp: 0.4 });
      return { plate: { photo: "ana_kapi", filter: th ? "thermal" : mode === "normal" ? "normal" : "nightVision", drift: d }, anchors: {}, node: null };
    }
    default:
      return null;
  }
};
