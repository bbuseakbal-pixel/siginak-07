import React from "react";
import { Audio, Sequence, interpolate, staticFile } from "remotion";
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

export const MusicBed: React.FC = () => (
  <>
    {MUSIC_SEGMENTS.filter((m) => hasAudio(m.file)).map((m) => (
      <Sequence key={`${m.file}-${m.from}`} from={m.from} durationInFrames={m.duration} layout="none">
        <Audio
          src={staticFile(m.file)}
          loop
          volume={(f) => m.volume * interpolate(f, [0, 30, m.duration - 30, m.duration], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
        />
      </Sequence>
    ))}
  </>
);
