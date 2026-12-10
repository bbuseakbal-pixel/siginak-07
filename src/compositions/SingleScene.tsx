import React from "react";
import { AbsoluteFill } from "remotion";
import { z } from "zod";
import { TIMELINE } from "../data/timeline";
import { SceneRenderer } from "../scenes/SceneRenderer";

export const singleSceneSchema = z.object({ sceneId: z.enum(TIMELINE.map((s) => s.id) as [string, ...string[]]) });

/** Studio'da tek sahneyi hızlı önizlemek / ayrı render almak için. */
export const SingleScene: React.FC<z.infer<typeof singleSceneSchema>> = ({ sceneId }) => {
  const scene = TIMELINE.find((s) => s.id === sceneId) ?? TIMELINE[0];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <SceneRenderer scene={scene} />
    </AbsoluteFill>
  );
};
