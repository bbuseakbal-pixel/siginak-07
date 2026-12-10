import React from "react";
import type { FigureColors } from "./palette";

// Yerel koordinatlar: ayaklar (0,0), baş tepesi ≈ (0,-410). Ölçek s ile.

export interface Build {
  shoulder: number; // yarım omuz genişliği
  hip: number;
  headR: number;
  coat?: number; // paltonun indiği y (örn. -60); yoksa yok
  height?: number; // 1 = 410 birim
}

export const BUILDS = {
  slim: { shoulder: 58, hip: 46, headR: 27 },
  coat: { shoulder: 62, hip: 58, headR: 27, coat: -70 },
  bulky: { shoulder: 84, hip: 66, headR: 31 },
  suit: { shoulder: 68, hip: 52, headR: 28 },
  child: { shoulder: 40, hip: 34, headR: 25, height: 0.64 },
  jacket: { shoulder: 60, hip: 52, headR: 27, coat: -150 },
} satisfies Record<string, Build>;

export interface PersonProps {
  id: string;
  x: number;
  y: number;
  s?: number;
  build: Build;
  colors: FigureColors;
  /** Kol açıları (derece, 0 = aşağı, + = dışa/yukarı). */
  armL?: number;
  armR?: number;
  /** Kolun uzunluk çarpanı (kameraya uzanan yumruk için). */
  reachR?: number;
  /** Diz çökme 0–1 */
  kneel?: number;
  /** Nefes (0–1, gövde ölçeği) */
  breath?: number;
  /** Başın yana dönüşü (-1..1) */
  look?: number;
  /** Gece görüşünde yansıyan gözler */
  eyes?: boolean;
  /** Arkası dönük (göz yok, hafif farklı omuz) */
  back?: boolean;
  /** Yerel koordinatlarda üst katman (anomali lekeleri, eşyalar). */
  children?: React.ReactNode;
  /** Gövdenin arkasında çizilecek katman. */
  under?: React.ReactNode;
  opacity?: number;
}

const Arm: React.FC<{ sx: number; sy: number; angle: number; len: number; w: number; fill: string; outline: string }> = ({
  sx,
  sy,
  angle,
  len,
  w,
  fill,
  outline,
}) => (
  <g transform={`translate(${sx} ${sy}) rotate(${angle})`}>
    <rect x={-w / 2} y={0} width={w} height={len} rx={w / 2} fill={fill} stroke={outline} strokeWidth={1.2} />
  </g>
);

export const Person: React.FC<PersonProps> = ({
  id,
  x,
  y,
  s = 1,
  build,
  colors,
  armL = 6,
  armR = -6,
  reachR = 1,
  kneel = 0,
  breath = 0,
  look = 0,
  eyes = false,
  back = false,
  children,
  under,
  opacity = 1,
}) => {
  const hs = build.height ?? 1;
  const drop = kneel * 120; // diz çökünce gövde iner
  const shoulderY = -330 + drop;
  const hipY = -185 + drop;
  const chest = 1 + breath * 0.025;
  const { shoulder: sh, hip, headR } = build;
  const torsoPath = `M ${-sh} ${shoulderY} Q 0 ${shoulderY - 16} ${sh} ${shoulderY} L ${hip * (build.coat ? 1.08 : 1)} ${
    build.coat ? build.coat + drop * 0.4 : hipY
  } L ${-hip * (build.coat ? 1.08 : 1)} ${build.coat ? build.coat + drop * 0.4 : hipY} Z`;
  const legH = 185 - drop * 0.55;
  const headY = shoulderY - 46;
  const filter = colors.blur ? `url(#blur-${id})` : undefined;

  return (
    <g transform={`translate(${x} ${y}) scale(${s * hs})`} opacity={opacity}>
      {colors.blur ? (
        <defs>
          <filter id={`blur-${id}`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation={colors.blur} />
          </filter>
        </defs>
      ) : null}
      {under}
      <g filter={filter}>
        {/* Bacaklar */}
        {kneel > 0.5 ? (
          <>
            <rect x={-hip + 4} y={hipY - 10} width={hip * 2 - 8} height={60} rx={22} fill={colors.limb} />
            <rect x={-hip - 30} y={hipY + 30} width={hip * 2 + 60} height={42} rx={20} fill={colors.limb} />
          </>
        ) : (
          <>
            <rect x={-hip + 4} y={-legH} width={32} height={legH} rx={14} fill={colors.limb} stroke={colors.outline} strokeWidth={1.2} />
            <rect x={hip - 36} y={-legH} width={32} height={legH} rx={14} fill={colors.limb} stroke={colors.outline} strokeWidth={1.2} />
          </>
        )}
        {/* Kollar (arkada) */}
        <Arm sx={-sh + 12} sy={shoulderY + 10} angle={armL} len={160} w={27} fill={colors.limb} outline={colors.outline} />
        <Arm sx={sh - 12} sy={shoulderY + 10} angle={armR} len={160 * reachR} w={27 * Math.sqrt(reachR)} fill={colors.limb} outline={colors.outline} />
        {/* Gövde */}
        <g transform={`translate(0 ${shoulderY}) scale(${chest} 1) translate(0 ${-shoulderY})`}>
          <path d={torsoPath} fill={colors.torso} stroke={colors.outline} strokeWidth={1.4} strokeLinejoin="round" />
        </g>
        {/* Boyun + baş */}
        <rect x={-11} y={shoulderY - 26} width={22} height={30} fill={colors.limb} />
        <ellipse cx={look * 10} cy={headY} rx={headR} ry={headR * 1.22} fill={colors.head} stroke={colors.outline} strokeWidth={1.4} />
      </g>
      {eyes && !back ? (
        <g>
          <circle cx={look * 18 - 9} cy={headY - 4} r={3.2} fill="#ffffff" opacity={0.95} />
          <circle cx={look * 18 + 9} cy={headY - 4} r={3.2} fill="#ffffff" opacity={0.95} />
        </g>
      ) : null}
      {children}
    </g>
  );
};

/** Person'ın iç geometrisini dışarıdan hesaplamak için (lekeler, eşyalar). */
export const personGeometry = (kneel = 0) => {
  const drop = kneel * 120;
  return { shoulderY: -330 + drop, hipY: -185 + drop, headY: -376 + drop };
};
