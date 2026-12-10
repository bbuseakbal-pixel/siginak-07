import React, { createContext, useContext } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { TimedScene } from "../data/timeline";

const Ctx = createContext<TimedScene | null>(null);

export const SceneProvider: React.FC<{ scene: TimedScene; children: React.ReactNode }> = ({ scene, children }) => (
  <Ctx.Provider value={scene}>{children}</Ctx.Provider>
);

/** Aktif sahne + sahne içi kare/saniye/ilerleme. Sequence içinde kullanılmalı. */
export const useScene = () => {
  const scene = useContext(Ctx);
  if (!scene) throw new Error("useScene: SceneProvider dışında çağrıldı");
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return {
    scene,
    frame,
    fps,
    t: frame / fps,
    progress: Math.min(1, frame / scene.durationInFrames),
  };
};
