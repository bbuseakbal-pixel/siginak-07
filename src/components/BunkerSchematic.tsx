import React from "react";
import { interpolate } from "remotion";
import { useScene } from "../lib/SceneContext";
import { blink } from "../lib/utils";
import { C, FONT_MONO } from "../theme";

interface Room {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  level: "surface" | "control" | "B1" | "B2";
}

const ROOMS: Room[] = [
  { x: 470, y: 170, w: 260, h: 90, label: "ANA KAPI / KONTROL ODASI", level: "control" },
  { x: 180, y: 370, w: 250, h: 120, label: "B1 · YATAKHANE", level: "B1" },
  { x: 470, y: 370, w: 220, h: 120, label: "B1 · HİDROPONİK SERA", level: "B1" },
  { x: 730, y: 370, w: 250, h: 120, label: "B1 · CO2 FİLTRE", level: "B1" },
  { x: 180, y: 580, w: 300, h: 130, label: "B2 · EK YATAKHANE (47)", level: "B2" },
  { x: 520, y: 580, w: 180, h: 130, label: "B2 · ASANSÖR", level: "B2" },
  { x: 740, y: 580, w: 240, h: 130, label: "B2 · SU VANALARI", level: "B2" },
];

/** Sığınağın tel-çerçeve kesiti; çizgiler zamanla çizilir, B2 bölümü "sinyal yok". */
export const BunkerSchematic: React.FC<{ width: number; height: number }> = ({ width, height }) => {
  const { t, frame } = useScene();
  const draw = (start: number, dur = 1.2) => interpolate(t, [start, start + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const stroke = C.green;
  const b2Glitch = t > 17.5 && blink(frame, 7, 0.4);

  return (
    <svg width={width} height={height} viewBox="0 0 1160 780" style={{ fontFamily: FONT_MONO }}>
      <defs>
        <pattern id="hatch" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="14" stroke={C.greenDim} strokeWidth="1.2" strokeOpacity="0.5" />
        </pattern>
      </defs>
      {/* Toprak */}
      <rect x={0} y={110} width={1160} height={670} fill="url(#hatch)" opacity={draw(0.2, 1)} />
      {/* Yüzey */}
      <line x1={0} y1={110} x2={1160 * draw(0.2)} y2={110} stroke={stroke} strokeWidth={3} />
      <text x={20} y={96} fill={stroke} fontSize={20} opacity={draw(0.4)}>
        YÜZEY · SALGIN BÖLGESİ
      </text>
      {/* Derinlik cetveli */}
      {[0, 10, 20, 30, 40, 50].map((m, i) => (
        <g key={m} opacity={draw(0.6 + i * 0.1)}>
          <line x1={1080} y1={110 + m * 13} x2={1110} y2={110 + m * 13} stroke={stroke} />
          <text x={1040} y={116 + m * 13} fill={C.greenDim} fontSize={16} textAnchor="end">
            -{m} M
          </text>
        </g>
      ))}
      {/* Ana şaft */}
      <rect x={570} y={110} width={60} height={60} fill="none" stroke={stroke} strokeWidth={2} strokeDasharray="300" strokeDashoffset={300 * (1 - draw(1))} />
      <rect x={585} y={260} width={30} height={320} fill="none" stroke={stroke} strokeWidth={2} strokeDasharray="800" strokeDashoffset={800 * (1 - draw(2.5, 2))} />
      {/* Odalar */}
      {ROOMS.map((r, i) => {
        const p = draw(1.5 + i * 0.7, 1);
        const per = 2 * (r.w + r.h);
        const isB2 = r.level === "B2";
        const col = isB2 ? (b2Glitch ? C.red : "#4e8f61") : stroke;
        return (
          <g key={r.label}>
            <rect
              x={r.x}
              y={r.y}
              width={r.w}
              height={r.h}
              fill={isB2 ? "rgba(0,0,0,0.6)" : "rgba(10,40,20,0.6)"}
              stroke={col}
              strokeWidth={2}
              strokeDasharray={per}
              strokeDashoffset={per * (1 - p)}
            />
            <text x={r.x + 12} y={r.y + 28} fill={col} fontSize={18} opacity={p}>
              {r.label}
            </text>
            {isB2 && t > 18.5 ? (
              <text x={r.x + 12} y={r.y + r.h - 16} fill={C.red} fontSize={16} opacity={blink(frame, 30) ? 1 : 0.3}>
                SİNYAL YOK
              </text>
            ) : null}
          </g>
        );
      })}
      {/* Kat etiketleri */}
      <text x={40} y={440} fill={stroke} fontSize={34} fontWeight={700} opacity={draw(3)}>
        B1
      </text>
      <text x={40} y={650} fill={b2Glitch ? C.red : stroke} fontSize={34} fontWeight={700} opacity={draw(5.5)}>
        B2
      </text>
      {/* SEN BURADASIN */}
      {t > 1.5 ? (
        <g>
          <circle cx={600} cy={215} r={10} fill={C.red} opacity={blink(frame, 30) ? 1 : 0.3} />
          <circle cx={600} cy={215} r={10 + ((t * 30) % 30)} fill="none" stroke={C.red} opacity={1 - ((t * 30) % 30) / 30} />
          <text x={616} y={250} fill={C.red} fontSize={18}>
            SEN
          </text>
        </g>
      ) : null}
      {/* Kişi noktaları: B1 ve B2 yatakhaneleri (sistemin iddiası) */}
      {Array.from({ length: 47 }).map((_, i) => {
        const inB2 = i >= 0;
        const x = 200 + (i % 12) * 22;
        const y = 620 + Math.floor(i / 12) * 20;
        return inB2 ? <circle key={i} cx={x} cy={y} r={4} fill={C.green} opacity={draw(6 + i * 0.05, 0.2) * (b2Glitch ? 0.1 : 0.85)} /> : null;
      })}
    </svg>
  );
};
