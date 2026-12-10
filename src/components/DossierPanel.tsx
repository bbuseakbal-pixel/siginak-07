import React from "react";
import { FileText } from "lucide-react";
import { CANDIDATES } from "../data/candidates";
import type { CandidateId } from "../data/types";
import { useScene } from "../lib/SceneContext";
import { blink, typewriter } from "../lib/utils";
import { C, FONT_DISPLAY, FONT_MONO } from "../theme";

/** Daktilo efektiyle dolan aday dosyası. extraLines sahneye özel satırlar (veritabanı eşleşmeleri vb.). */
export const DossierPanel: React.FC<{
  candidateId: CandidateId;
  width: number;
  height: number;
  start?: number;
  extraLines?: { text: string; atSecond: number; color?: string }[];
  fontSize?: number;
  maxLines?: number;
}> = ({ candidateId, width, height, start = 0.6, extraLines = [], fontSize = 22, maxLines }) => {
  const { t, frame } = useScene();
  const p = CANDIDATES[candidateId];
  const cps = 42;
  const lines = maxLines ? p.dossier.slice(0, maxLines) : p.dossier;
  // Satırlar sırayla yazılır
  let cursor = start;
  const timed = lines.map((text) => {
    const s = cursor;
    cursor += text.length / cps + 0.25;
    return { text, start: s };
  });
  const typing = timed.find((l) => t >= l.start && t < l.start + l.text.length / cps);
  const highlight = (text: string) =>
    /KARANTİNA|ECZANE|KESİNTİ|İPTAL|OKUNAMADI|YOK/.test(text) ? C.amber : /DOĞRULANDI/.test(text) ? C.green : C.white;

  return (
    <div style={{ width, height, padding: "18px 22px", fontFamily: FONT_MONO, color: C.white, position: "relative" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, color: p.accentColor, marginBottom: 14 }}>
        <FileText size={30} />
        <div>
          <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 28, letterSpacing: 2 }}>DOSYA · {p.displayName}</div>
          <div style={{ fontSize: 14, color: C.greenDim, letterSpacing: 2 }}>
            {p.camera} · ULUSAL KAYIT SORGUSU · {p.personnel ? `PERSONEL: ${p.personnel.status}` : "PERSONEL KAYDI YOK"}
          </div>
        </div>
      </div>
      {timed.map((l, i) =>
        t >= l.start ? (
          <div key={i} style={{ fontSize, lineHeight: 1.45, color: highlight(l.text), marginBottom: 4 }}>
            <span style={{ color: C.greenDim }}>{String(i + 1).padStart(2, "0")} │ </span>
            {typewriter(l.text, t, l.start, cps)}
            {typing === l && blink(frame, 20) ? "█" : ""}
          </div>
        ) : null,
      )}
      {extraLines.map((l, i) =>
        t >= l.atSecond ? (
          <div key={`x${i}`} style={{ fontSize, lineHeight: 1.45, color: l.color ?? C.amber, marginTop: 10, borderTop: `1px dashed ${C.panelBorder}`, paddingTop: 8 }}>
            ▶ {typewriter(l.text, t, l.atSecond, cps)}
          </div>
        ) : null,
      )}
    </div>
  );
};
