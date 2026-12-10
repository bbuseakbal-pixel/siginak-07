import type { IntercomLine } from "../data/types";

export const WORDS_PER_SECOND = 2.3;

export interface SpeechChunk {
  speaker: IntercomLine["speaker"];
  text: string;
  start: number;
  end: number;
  lineIndex: number;
}

/**
 * Replikleri cümle parçalarına bölüp kelime sayısına göre zamanlar.
 * Altyazı ve sentetik interkom dalgası (ses dosyası yokken) bunu kullanır.
 */
export const buildSpeechChunks = (lines: IntercomLine[], sceneDuration: number): SpeechChunk[] => {
  const out: SpeechChunk[] = [];
  lines.forEach((line, li) => {
    const next = lines.slice(li + 1).find((l) => l.atSecond > line.atSecond);
    const words = line.text.split(/\s+/).filter(Boolean).length;
    const natural = words / WORDS_PER_SECOND + 0.4;
    const limit = (next ? next.atSecond : sceneDuration) - line.atSecond - 0.1;
    // Aynı anda başlayan/çakışan kısa bağırışlar (S21) için en az 0.7 sn
    const total = line.duration ?? Math.max(0.7, Math.min(natural, limit > 0 ? limit : natural));
    const parts = line.text.match(/[^.!?…]+[.!?…]+["”]?|[^.!?…]+$/g)?.map((s) => s.trim()).filter(Boolean) ?? [line.text];
    // Çok kısa parçaları birleştir (≥ 4 kelime)
    const merged: string[] = [];
    for (const p of parts) {
      const last = merged[merged.length - 1];
      if (last && last.split(/\s+/).length < 4) merged[merged.length - 1] = `${last} ${p}`;
      else merged.push(p);
    }
    const totalWords = merged.reduce((s, p) => s + p.split(/\s+/).length, 0);
    let cursor = line.atSecond;
    merged.forEach((p) => {
      const d = (p.split(/\s+/).length / totalWords) * total;
      out.push({ speaker: line.speaker, text: p, start: cursor, end: cursor + d, lineIndex: li });
      cursor += d;
    });
  });
  return out;
};

export const activeChunk = (chunks: SpeechChunk[], t: number) => {
  const active = chunks.filter((c) => t >= c.start && t < c.end);
  return active[active.length - 1] ?? null;
};
