import React from "react";
import { AbsoluteFill, Series } from "remotion";
import { MusicBed } from "../components/MusicBed";
import { TIMELINE } from "../data/timeline";
import { SceneRenderer } from "../scenes/SceneRenderer";

/** Ana video: 36 sahne art arda + sahneler arası kesintisiz müzik. */
export const Siginak07: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <Series>
      {TIMELINE.map((scene) => (
        <Series.Sequence key={scene.id} durationInFrames={scene.durationInFrames} name={scene.id}>
          <SceneRenderer scene={scene} />
        </Series.Sequence>
      ))}
    </Series>
    <MusicBed />
  </AbsoluteFill>
);
