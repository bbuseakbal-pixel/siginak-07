import React from "react";
import { Audio, Sequence, interpolate, staticFile } from "remotion";
import { FPS } from "../data/scenes";
import { TIMELINE } from "../data/timeline";
import { hasAudio } from "./SceneAudio";

interface Segment {
  file: string;
  volume: number;
  from: number;
  duration: number;
}

/** Aynı müziği kullanan ardışık sahneleri tek parça yapar; müzik sahne geçişlerinde yeniden başlamaz. */
export const MUSIC_SEGMENTS: Segment[] = TIMELINE.reduce<Segment[]>((acc, s) => {
  const last = acc[acc.length - 1];
  if (s.music && last && last.file === s.music.file && last.from + last.duration === s.startFrame) {
    last.duration += s.durationInFrames;
  } else if (s.music) {
    acc.push({ file: s.music.file, volume: s.music.volume, from: s.startFrame, duration: s.durationInFrames });
  }
  return acc;
}, []);

// Konuşma anları (kare): müzik bu aralıklarda kısılır ("ducking") ki replikler net duyulsun.
const DUCK = 0.55; // konuşurken müzik seviyesinin çarpanı
const RAMP = 18; // kısma / geri açma geçişi (kare)
const SPEECH: [number, number][] = TIMELINE.flatMap((s) =>
  s.intercomLines.map((l): [number, number] => {
    const a = s.startFrame + Math.round(l.atSecond * FPS);
    return [a, a + Math.round((l.duration ?? 2) * FPS)];
  }),
);
const duckAt = (frame: number) => {
  let d = 1;
  for (const [a, b] of SPEECH) {
    if (frame < a - RAMP || frame > b + RAMP) continue;
    const k = frame < a ? (a - frame) / RAMP : frame > b ? (frame - b) / RAMP : 0;
    d = Math.min(d, DUCK + (1 - DUCK) * k);
  }
  return d;
};

export const MusicBed: React.FC = () => (
  <>
    {MUSIC_SEGMENTS.filter((m) => hasAudio(m.file)).map((m) => (
      <Sequence key={`${m.file}-${m.from}`} from={m.from} durationInFrames={m.duration} layout="none">
        <Audio
          src={staticFile(m.file)}
          loop
          volume={(f) => m.volume * duckAt(m.from + f) * interpolate(f, [0, 30, m.duration - 30, m.duration], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
        />
      </Sequence>
    ))}
  </>
);
