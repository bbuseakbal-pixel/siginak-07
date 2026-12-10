import React from "react";
import { random } from "remotion";
import type { CameraMode } from "../../data/types";
import { sceneBackground } from "./palette";

export const VB_W = 1000;
export const VB_H = 540;

/** Dış giriş avlusu: beton duvar, kapı kasası, zemin, yağmur, IR projektör. */
export const OutdoorEnv: React.FC<{ mode: CameraMode; frame: number; seed: string; rain?: boolean }> = ({ mode, frame, seed, rain = true }) => {
  const bg = sceneBackground(mode);
  const drops = Array.from({ length: mode === "thermal" ? 0 : 70 });
  return (
    <g>
      <defs>
        <linearGradient id={`sky-${seed}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={bg.top} />
          <stop offset="1" stopColor={bg.bottom} />
        </linearGradient>
        <radialGradient id={`ir-${seed}`} cx="0.5" cy="0.45" r="0.6">
          <stop offset="0" stopColor={mode === "nightVision" ? "#3dff78" : "#000"} stopOpacity={mode === "nightVision" ? 0.28 : 0} />
          <stop offset="1" stopColor="#000" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width={VB_W} height={VB_H} fill={`url(#sky-${seed})`} />
      {/* Beton duvar panelleri */}
      {Array.from({ length: 6 }).map((_, i) => (
        <rect key={i} x={i * 170 - 20} y={40} width={166} height={360} fill={bg.wall} stroke={bg.detail} strokeOpacity={0.35} />
      ))}
      {/* Kapı kasası ve uyarı şeritleri */}
      <rect x={-10} y={20} width={90} height={470} fill={bg.wall} stroke={bg.detail} strokeOpacity={0.6} />
      {Array.from({ length: 9 }).map((_, i) => (
        <path key={i} d={`M -10 ${60 + i * 48} l 90 -30 v 14 l -90 30 z`} fill={bg.detail} opacity={0.45} />
      ))}
      <text x={110} y={86} fill={bg.detail} fontSize={22} fontFamily="monospace" opacity={0.7}>
        S-07 / GİRİŞ A
      </text>
      {/* Zemin */}
      <path d={`M 0 400 L ${VB_W} 400 L ${VB_W} ${VB_H} L 0 ${VB_H} Z`} fill={bg.floor} />
      {Array.from({ length: 8 }).map((_, i) => (
        <line key={i} x1={500} y1={400} x2={-400 + i * 260} y2={VB_H} stroke={bg.detail} strokeOpacity={0.18} />
      ))}
      <rect width={VB_W} height={VB_H} fill={`url(#ir-${seed})`} />
      {/* Yağmur */}
      {rain
        ? drops.map((_, i) => {
            const x0 = random(`${seed}-rx-${i}`) * 1100 - 50;
            const speed = 18 + random(`${seed}-rs-${i}`) * 14;
            const y0 = ((random(`${seed}-ry-${i}`) * 700 + frame * speed) % 700) - 80;
            return <line key={i} x1={x0} y1={y0} x2={x0 - 6} y2={y0 + 34} stroke={mode === "nightVision" ? "#b8ffc8" : "#8a96a0"} strokeOpacity={0.22} strokeWidth={1.4} />;
          })
        : null}
    </g>
  );
};

/** İç mekân: koridor / teknik oda. variant ile detay değişir. */
export const IndoorEnv: React.FC<{ mode: CameraMode; variant: "control" | "filter" | "greenhouse" | "b2door"; frame: number }> = ({
  mode,
  variant,
  frame,
}) => {
  const bg = sceneBackground(mode);
  return (
    <g>
      <rect width={VB_W} height={VB_H} fill={bg.top} />
      {/* Perspektif koridor */}
      <path d="M 0 0 L 330 150 L 670 150 L 1000 0 Z" fill={bg.wall} opacity={0.9} />
      <path d="M 0 540 L 330 380 L 670 380 L 1000 540 Z" fill={bg.floor} />
      <path d="M 0 0 L 330 150 L 330 380 L 0 540 Z" fill={bg.wall} />
      <path d="M 1000 0 L 670 150 L 670 380 L 1000 540 Z" fill={bg.wall} />
      <rect x={330} y={150} width={340} height={230} fill={bg.bottom} stroke={bg.detail} strokeOpacity={0.5} />
      {/* Borular */}
      {[30, 60, 90].map((y, i) => (
        <path key={i} d={`M 0 ${y} L 330 ${150 + i * 10} L 670 ${150 + i * 10} L 1000 ${y}`} stroke={bg.detail} strokeWidth={8 - i * 2} fill="none" opacity={0.55} />
      ))}
      {variant === "filter" ? (
        <g>
          <rect x={410} y={190} width={180} height={190} rx={10} fill={bg.wall} stroke={bg.detail} strokeWidth={3} />
          {Array.from({ length: 8 }).map((_, i) => (
            <line key={i} x1={425} y1={205 + i * 20} x2={575} y2={205 + i * 20} stroke={bg.detail} strokeOpacity={0.6} />
          ))}
          <circle cx={500} cy={286} r={34} fill="none" stroke={bg.detail} strokeWidth={4} transform={`rotate(${frame * 9} 500 286)`} strokeDasharray="20 10" />
          <text x={428} y={182} fontSize={16} fill={bg.detail} fontFamily="monospace">
            CO2 FİLTRE ÜNİTESİ F-2
          </text>
        </g>
      ) : null}
      {variant === "greenhouse" ? (
        <g>
          {[200, 260, 320].map((y, r) => (
            <g key={r}>
              <rect x={350} y={y} width={300} height={10} fill={bg.detail} />
              {Array.from({ length: 10 }).map((_, i) => (
                <path key={i} d={`M ${365 + i * 29} ${y} q -6 -22 0 -34 q 6 12 0 34`} fill={mode === "normal" ? "#3cff8a" : bg.detail} opacity={0.8} />
              ))}
            </g>
          ))}
          <rect x={330} y={150} width={340} height={230} fill={mode === "normal" ? "#c04dff" : "#000"} opacity={mode === "normal" ? 0.18 : 0} />
        </g>
      ) : null}
      {variant === "b2door" ? (
        <g>
          <rect x={380} y={160} width={240} height={220} fill={bg.wall} stroke={bg.detail} strokeWidth={4} />
          <rect x={395} y={175} width={210} height={190} fill={bg.top} stroke={bg.detail} strokeOpacity={0.5} />
          <circle cx={500} cy={270} r={44} fill="none" stroke={bg.detail} strokeWidth={6} />
          <text x={448} y={152} fontSize={20} fill={bg.detail} fontFamily="monospace">
            SEKTÖR B2
          </text>
          <rect x={630} y={240} width={26} height={40} fill={bg.detail} opacity={0.7} />
        </g>
      ) : null}
      {variant === "control" ? (
        <g>
          <rect x={360} y={180} width={280} height={200} fill={bg.wall} stroke={bg.detail} strokeWidth={4} />
          <text x={430} y={172} fontSize={18} fill={bg.detail} fontFamily="monospace">
            KONTROL ODASI
          </text>
          {/* Konsollar */}
          <path d="M 0 440 L 260 380 L 260 420 L 0 500 Z" fill={bg.detail} opacity={0.5} />
          <path d="M 1000 440 L 740 380 L 740 420 L 1000 500 Z" fill={bg.detail} opacity={0.5} />
          {Array.from({ length: 6 }).map((_, i) => (
            <rect key={i} x={40 + i * 36} y={432 - i * 9} width={20} height={8} fill={frame % (40 + i * 7) < 20 ? "#ff4040" : bg.detail} />
          ))}
        </g>
      ) : null}
      {/* Tavan lambası */}
      <ellipse cx={500} cy={40} rx={80} ry={10} fill={bg.detail} opacity={0.5} />
    </g>
  );
};
