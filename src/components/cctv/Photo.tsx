import React from "react";
import { Img, staticFile } from "remotion";
import { noise2D } from "@remotion/noise";
import { VB_H, VB_W } from "./Environment";
import { thermalColor } from "./palette";

/**
 * Fotoğraf plakaları: public/images/scenes/*.jpg (1672x941) tam kare CCTV görüntüsü olarak kullanılır.
 * Görsel HTML <Img> olarak çizilir (Remotion yüklenmesini bekler); renk modu SVG filtreleriyle verilir.
 * Koordinatlar her zaman fotoğraf pikselinde yazılır ve pv() ile kamera viewBox'ına (1000x540) çevrilir.
 */
export type PhotoName = "selin" | "murat" | "tarik_elif" | "hakan" | "zeynep" | "b2_koridor" | "ana_kapi";
export type PhotoFilter = "normal" | "nightVision" | "thermal" | "thermalDeep";

export const PHOTO_W = 1672;
export const PHOTO_H = 941;
const S = VB_W / PHOTO_W;
const PLATE_H = PHOTO_H * S;
const OY = (PLATE_H - VB_H) / 2;

/** Fotoğraf pikseli → viewBox. */
export const pv = (x: number, y: number) => ({ x: x * S, y: y * S - OY });
/** Fotoğraf pikseli uzunluk → viewBox. */
export const pl = (v: number) => v * S;

export interface Drift {
  k: number;
  dx: number;
  dy: number;
  /** Ölçek merkezi (viewBox). */
  cx: number;
  cy: number;
}

/** Yavaş "Ken Burns" kayması: sabit güvenlik kamerasına canlılık verir. */
export const makeDrift = (t: number, seed: string, opts: Partial<Drift> & { amp?: number } = {}): Drift => {
  const amp = opts.amp ?? 1;
  return {
    k: (opts.k ?? 1.04) + noise2D(`${seed}-k`, t * 0.05, 0) * 0.01 * amp,
    dx: (opts.dx ?? 0) + noise2D(`${seed}-x`, t * 0.06, 0) * 7 * amp,
    dy: (opts.dy ?? 0) + noise2D(`${seed}-y`, t * 0.06, 3) * 4 * amp,
    cx: opts.cx ?? VB_W / 2,
    cy: opts.cy ?? VB_H / 2,
  };
};

export const driftPoint = (p: { x: number; y: number }, d: Drift) => ({ x: d.cx + (p.x - d.cx) * d.k + d.dx, y: d.cy + (p.y - d.cy) * d.k + d.dy });
export const driftTransform = (d: Drift) => `translate(${d.cx + d.dx} ${d.cy + d.dy}) scale(${d.k}) translate(${-d.cx} ${-d.cy})`;

// ─── Renk tabloları ────────────────────────────────────────
const parse = (c: string) => (c.match(/[\d.]+/g) ?? ["0", "0", "0"]).slice(0, 3).map((v) => Number(v) / 255);
const thermalTables = (from: number, to: number, n = 18, gamma = 1) => {
  const cols = Array.from({ length: n }, (_, i) => parse(thermalColor(from + (to - from) * Math.pow(i / (n - 1), gamma))));
  return [0, 1, 2].map((ch) => cols.map((c) => c[ch].toFixed(3)).join(" "));
};
const TH = thermalTables(-4, 15, 18, 1.15);
const TH_DEEP = thermalTables(0, 15, 18, 1.1);
const TH_HOT = thermalTables(27.5, 39.5, 18, 0.85);
const LUMA = "0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0 0 0 1 0";

const FILTER_ID: Record<PhotoFilter, string> = { normal: "ph-normal", nightVision: "ph-nv", thermal: "ph-th", thermalDeep: "ph-thd" };

/** Belgeye filtre tanımlarını ekler (aynı kimlikli kopyalar zararsızdır: hepsi özdeş). */
export const PhotoFilterDefs: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }} aria-hidden>
    <defs>
      <filter id="ph-normal" colorInterpolationFilters="sRGB">
        <feColorMatrix type="saturate" values="0.45" />
        <feComponentTransfer>
          <feFuncR type="gamma" amplitude="1.08" exponent="0.92" />
          <feFuncG type="gamma" amplitude="1.1" exponent="0.92" />
          <feFuncB type="gamma" amplitude="1.1" exponent="0.92" />
        </feComponentTransfer>
      </filter>
      <filter id="ph-nv" colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values={LUMA} />
        <feComponentTransfer>
          <feFuncR type="gamma" amplitude="1.25" exponent="0.7" />
          <feFuncG type="gamma" amplitude="1.25" exponent="0.7" />
          <feFuncB type="gamma" amplitude="1.25" exponent="0.7" />
        </feComponentTransfer>
        <feComponentTransfer>
          <feFuncR type="table" tableValues="0 0.03 0.22 0.75" />
          <feFuncG type="table" tableValues="0.01 0.2 0.68 1" />
          <feFuncB type="table" tableValues="0 0.05 0.26 0.8" />
        </feComponentTransfer>
      </filter>
      <filter id="ph-th" colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values={LUMA} />
        <feGaussianBlur stdDeviation="1.2" />
        <feComponentTransfer>
          <feFuncR type="table" tableValues={TH[0]} />
          <feFuncG type="table" tableValues={TH[1]} />
          <feFuncB type="table" tableValues={TH[2]} />
        </feComponentTransfer>
      </filter>
      <filter id="ph-hot" colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values={LUMA} />
        <feComponentTransfer>
          <feFuncR type="gamma" amplitude="1.15" exponent="0.75" />
          <feFuncG type="gamma" amplitude="1.15" exponent="0.75" />
          <feFuncB type="gamma" amplitude="1.15" exponent="0.75" />
        </feComponentTransfer>
        <feGaussianBlur stdDeviation="1.6" />
        <feComponentTransfer>
          <feFuncR type="table" tableValues={TH_HOT[0]} />
          <feFuncG type="table" tableValues={TH_HOT[1]} />
          <feFuncB type="table" tableValues={TH_HOT[2]} />
        </feComponentTransfer>
      </filter>
      <filter id="ph-thd" colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values={LUMA} />
        <feComponentTransfer>
          <feFuncR type="gamma" amplitude="1.5" exponent="0.6" />
          <feFuncG type="gamma" amplitude="1.5" exponent="0.6" />
          <feFuncB type="gamma" amplitude="1.5" exponent="0.6" />
        </feComponentTransfer>
        <feGaussianBlur stdDeviation="1.5" />
        <feComponentTransfer>
          <feFuncR type="table" tableValues={TH_DEEP[0]} />
          <feFuncG type="table" tableValues={TH_DEEP[1]} />
          <feFuncB type="table" tableValues={TH_DEEP[2]} />
        </feComponentTransfer>
      </filter>
    </defs>
  </svg>
);

export interface PlateSpec {
  photo: PhotoName;
  filter: PhotoFilter;
  drift: Drift;
  /** Ek CSS filtresi (örn. brightness(0.4)). */
  css?: string;
  /** Termal: bu gövde bölgeleri (fotoğraf pikseli) sıcak paletle, fotoğraf detayı korunarak boyanır. */
  heat?: Blob[];
  heatOpacity?: number;
  heatBlur?: number;
}

const maskCache = new Map<string, string>();
const heatMask = (blobs: Blob[], blur: number) => {
  const key = JSON.stringify(blobs) + blur;
  const hit = maskCache.get(key);
  if (hit) return hit;
  const shapes = blobs
    .map((b) => `<ellipse cx="${b.x.toFixed(1)}" cy="${b.y.toFixed(1)}" rx="${b.rx.toFixed(1)}" ry="${b.ry.toFixed(1)}"${b.rot ? ` transform="rotate(${b.rot} ${b.x} ${b.y})"` : ""}/>`)
    .join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${PHOTO_W}" height="${PHOTO_H}" viewBox="0 0 ${PHOTO_W} ${PHOTO_H}"><filter id="b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${blur}"/></filter><g filter="url(#b)" fill="#fff">${shapes}</g></svg>`;
  const url = `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
  if (maskCache.size > 400) maskCache.clear();
  maskCache.set(key, url);
  return url;
};

/**
 * Fotoğrafı, aynı boyuttaki bir SVG'nin viewBox="0 0 1000 540" + "xMidYMid slice" eşlemesiyle
 * birebir hizalı olacak şekilde yerleştirir.
 */
export const PhotoPlate: React.FC<{ spec: PlateSpec; width: number; height: number; style?: React.CSSProperties }> = ({ spec, width, height, style }) => {
  const sc = Math.max(width / VB_W, height / VB_H);
  const ox = (width - VB_W * sc) / 2;
  const oy = (height - VB_H * sc) / 2;
  const d = spec.drift;
  const src = staticFile(`images/scenes/${spec.photo}.jpg`);
  const box: React.CSSProperties = {
    position: "absolute",
    left: ox,
    top: oy - OY * sc,
    width: VB_W * sc,
    height: PLATE_H * sc,
    transformOrigin: `${d.cx * sc}px ${(d.cy + OY) * sc}px`,
    transform: `translate(${d.dx * sc}px, ${d.dy * sc}px) scale(${d.k})`,
  };
  const mask = spec.heat?.length ? heatMask(spec.heat, spec.heatBlur ?? 22) : null;
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", ...style }}>
      <PhotoFilterDefs />
      <Img src={src} style={{ ...box, filter: `url(#${FILTER_ID[spec.filter]}) ${spec.css ?? ""}`.trim() }} />
      {mask ? (
        <Img
          src={src}
          style={{
            ...box,
            opacity: spec.heatOpacity ?? 1,
            filter: `url(#ph-hot) ${spec.css ?? ""}`.trim(),
            maskImage: mask,
            WebkitMaskImage: mask,
            maskSize: "100% 100%",
            WebkitMaskSize: "100% 100%",
            maskRepeat: "no-repeat",
            WebkitMaskRepeat: "no-repeat",
          }}
        />
      ) : null}
    </div>
  );
};

// ─── Termal ısı lekeleri ───────────────────────────────────
export interface Blob {
  x: number;
  y: number;
  rx: number;
  ry: number;
  c: number;
  rot?: number;
  /** sıcak çekirdek çizme */
  core?: boolean;
}

/** Fotoğraf koordinatlarında verilen gövde bölgelerini bulanık sıcaklık lekeleri olarak çizer. */
export const HeatBlobs: React.FC<{ id: string; blobs: Blob[]; blur?: number; opacity?: number }> = ({ id, blobs, blur = 9, opacity = 0.92 }) => (
  <g opacity={opacity}>
    <defs>
      <filter id={`heat-${id}`} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation={blur} />
      </filter>
    </defs>
    <g filter={`url(#heat-${id})`}>
      {blobs.map((b, i) => {
        const p = pv(b.x, b.y);
        const tr = b.rot ? `rotate(${b.rot} ${p.x} ${p.y})` : undefined;
        return (
          <g key={i} transform={tr}>
            <ellipse cx={p.x} cy={p.y} rx={pl(b.rx)} ry={pl(b.ry)} fill={thermalColor(b.c)} />
            {b.core !== false && b.rx > 35 ? <ellipse cx={p.x} cy={p.y} rx={pl(b.rx) * 0.55} ry={pl(b.ry) * 0.55} fill={thermalColor(b.c + 1.3)} /> : null}
          </g>
        );
      })}
    </g>
  </g>
);

/** Kamera modundan fotoğraf filtresine. */
export const plateFilter = (mode: string): PhotoFilter => (mode === "thermal" ? "thermal" : mode === "normal" ? "normal" : "nightVision");

/** Fotoğraf + hizalı SVG katmanı (viewBox 1000x540, slice). Çocuklar viewBox biriminde çizilir. */
export const PhotoStage: React.FC<{ spec: PlateSpec; width: number; height: number; children?: React.ReactNode; plateStyle?: React.CSSProperties }> = ({
  spec,
  width,
  height,
  children,
  plateStyle,
}) => (
  <div style={{ position: "relative", width, height, overflow: "hidden", background: "#000" }}>
    <PhotoPlate spec={spec} width={width} height={height} style={plateStyle} />
    <svg width={width} height={height} viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", inset: 0 }}>
      <g transform={driftTransform(spec.drift)}>{children}</g>
    </svg>
  </div>
);

const FIG_BODY =
  "M -0.13 -0.80 Q -0.175 -0.79 -0.185 -0.72 L -0.195 -0.43 Q -0.185 -0.385 -0.16 -0.41 L -0.15 -0.6 L -0.125 -0.45 L -0.105 -0.02 Q -0.06 0.01 -0.025 -0.02 L 0 -0.42 L 0.025 -0.02 Q 0.06 0.01 0.105 -0.02 L 0.125 -0.45 L 0.15 -0.6 L 0.16 -0.41 Q 0.185 -0.385 0.195 -0.43 L 0.185 -0.72 Q 0.175 -0.79 0.13 -0.80 Q 0.05 -0.83 0 -0.83 Q -0.05 -0.83 -0.13 -0.80 Z";

/** Termal insan silueti (viewBox; x = merkez, y = ayak, h = boy, w = genişlik). */
export const ThermalFigure: React.FC<{ x: number; y: number; h: number; w?: number; c: number; opacity?: number; blur?: number }> = ({ x, y, h, w, c, opacity = 1, blur }) => {
  const sx = w ? Math.min(1.15, Math.max(0.6, w / (0.39 * h))) : 1;
  return (
    <g opacity={opacity} style={{ filter: `blur(${blur ?? Math.max(0.8, h / 55)}px)` }}>
      <g transform={`translate(${x} ${y}) scale(${h * sx} ${h})`}>
        <path d={FIG_BODY} fill={thermalColor(c - 0.6)} />
        <rect x={-0.03} y={-0.85} width={0.06} height={0.06} fill={thermalColor(c)} />
        <ellipse cx={0} cy={-0.9} rx={0.068} ry={0.085} fill={thermalColor(c + 0.8)} />
        <path d="M -0.1 -0.76 L 0.1 -0.76 L 0.08 -0.5 L -0.08 -0.5 Z" fill={thermalColor(c + 0.3)} opacity={0.7} />
      </g>
    </g>
  );
};
