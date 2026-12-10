import React, { useMemo } from "react";
import { Radio } from "lucide-react";
import { staticFile } from "remotion";
import { noise2D } from "@remotion/noise";
import { useAudioData, visualizeAudio } from "@remotion/media-utils";
import { useScene } from "../lib/SceneContext";
import { activeChunk, buildSpeechChunks } from "../lib/speech";
import { blink } from "../lib/utils";
import { C, FONT_DISPLAY, FONT_MONO, SPEAKER_COLOR } from "../theme";
import { hasAudio } from "./SceneAudio";

const BARS = 64;

const CHANNEL: Record<string, string> = {
  SELİN: "CH-01 · 446.006",
  MURAT: "CH-02 · 446.018",
  TARIK: "CH-03 · 446.031",
  ELİF: "CH-03 · 446.031",
  HAKAN: "CH-04 · 446.043",
  ZEYNEP: "CH-05 · 446.056",
  SİSTEM: "SYS · DAHİLİ",
  ANLATICI: "— · BEKLEMEDE",
};

interface WaveProps {
  width: number;
  height: number;
  /** Büyük, tek başına telsiz görünümü (S33). */
  big?: boolean;
  /** Belirli bir saniyeden sonra düz çizgi (S35). */
  flatAfter?: number;
}

/** Ses yokken replik zamanlarından sentetik genlik üretir. */
const useSyntheticLevels = (big?: boolean) => {
  const { scene, t } = useScene();
  const chunks = useMemo(() => buildSpeechChunks(scene.intercomLines, scene.durationInSeconds), [scene]);
  const chunk = activeChunk(chunks, t);
  // Anlatıcı interkomdan geçmez → dalga düşük
  const speaking = chunk && chunk.speaker !== "ANLATICI";
  const shout = chunk && (chunk.speaker === "MURAT" || (big && chunk.speaker !== "SİSTEM")) ? 1.25 : 1;
  const syll = (Math.sin(t * 13.5) + 1) / 2; // hece ritmi
  const env = speaking ? (0.35 + 0.65 * syll) * shout : 0.09;
  const levels = Array.from({ length: BARS }, (_, i) => {
    const centre = 1 - Math.abs(i - BARS / 2) / (BARS / 2);
    const n = (noise2D("wave", i * 0.35, t * 9) + 1) / 2;
    return Math.min(1, env * (0.25 + 0.75 * centre) * (0.35 + n));
  });
  return { levels, speaker: chunk?.speaker ?? null, speaking: !!speaking };
};

const Bars: React.FC<{ levels: number[]; width: number; height: number; color: string }> = ({ levels, width, height, color }) => {
  const bw = width / levels.length;
  return (
    <svg width={width} height={height}>
      <line x1={0} y1={height / 2} x2={width} y2={height / 2} stroke={color} strokeOpacity={0.3} />
      {levels.map((v, i) => {
        const h = Math.max(2, v * height * 0.92);
        return <rect key={i} x={i * bw + 1} y={height / 2 - h / 2} width={bw - 2.5} height={h} fill={color} opacity={0.35 + v * 0.65} rx={1.5} />;
      })}
    </svg>
  );
};

const AudioBars: React.FC<{ src: string; width: number; height: number; color: string; frame: number; fps: number }> = ({
  src,
  width,
  height,
  color,
  frame,
  fps,
}) => {
  const data = useAudioData(staticFile(src));
  if (!data) return <Bars levels={Array(BARS).fill(0.02)} width={width} height={height} color={color} />;
  const raw = visualizeAudio({ audioData: data, frame, fps, numberOfSamples: BARS / 2, optimizeFor: "speed" });
  // Ayna simetrisi: düşük frekanslar ortada
  const half = raw.map((v) => Math.min(1, Math.sqrt(v) * 1.6));
  const levels = [...half.slice().reverse(), ...half];
  return <Bars levels={levels} width={width} height={height} color={color} />;
};

/** İnterkom / telsiz ses dalgası. Ses dosyası varsa gerçek spektrum, yoksa replik zamanlamasından sentez. */
export const IntercomWaveform: React.FC<WaveProps> = ({ width, height, big, flatAfter }) => {
  const { scene, frame, fps, t } = useScene();
  const synth = useSyntheticLevels(big);
  const flat = flatAfter != null && t >= flatAfter;
  const speaker = flat ? null : synth.speaker;
  const color = speaker && speaker !== "ANLATICI" ? SPEAKER_COLOR[speaker] : C.greenDim;
  const headerH = big ? 60 : 38;
  const waveH = height - headerH - 10;
  const useReal = hasAudio(scene.audioFile) && !flat;

  return (
    <div style={{ width, height, fontFamily: FONT_MONO, position: "relative" }}>
      <div style={{ height: headerH, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 14px", color }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: big ? 26 : 16, letterSpacing: 3 }}>
          <Radio size={big ? 30 : 18} />
          <span>{big ? "TELSİZ · B2 EKİBİ" : "İNTERKOM"}</span>
          <span style={{ opacity: 0.6 }}>{CHANNEL[speaker ?? "ANLATICI"]}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: big ? 34 : 20 }}>
          {speaker && speaker !== "ANLATICI" && synth.speaking ? (
            <>
              <span style={{ width: 12, height: 12, borderRadius: 12, background: blink(frame, 16) ? color : "transparent" }} />
              {speaker}
            </>
          ) : (
            <span style={{ opacity: 0.5 }}>{flat ? "SİNYAL YOK" : "SESSİZ"}</span>
          )}
        </div>
      </div>
      <div style={{ padding: "0 14px" }}>
        {useReal ? (
          <AudioBars src={scene.audioFile!} width={width - 28} height={waveH} color={color} frame={frame} fps={fps} />
        ) : (
          <Bars levels={flat ? Array(BARS).fill(0.01) : synth.levels} width={width - 28} height={waveH} color={color} />
        )}
      </div>
    </div>
  );
};
