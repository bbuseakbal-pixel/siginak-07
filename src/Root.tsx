import React from "react";
import { Composition } from "remotion";
import { FPS, HEIGHT, WIDTH } from "./data/scenes";
import { TIMELINE, TOTAL_FRAMES } from "./data/timeline";
import { SceneDebugView } from "./compositions/SceneDebugView";
import { Siginak07 } from "./compositions/Siginak07";
import { SingleScene, singleSceneSchema } from "./compositions/SingleScene";
import { Kapak, kapakSchema } from "./compositions/Kapak";
import { Fragman, FRAGMAN_DURATION, FRAGMAN_FPS } from "./compositions/Fragman";

export const RemotionRoot: React.FC = () => (
  <>
    {/* Ana video (≈ 11:26) */}
    <Composition id="Siginak07" component={Siginak07} durationInFrames={TOTAL_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
    {/* Tek sahne önizleme: Studio'da sağ panelden sceneId seç */}
    <Composition
      id="Sahne"
      component={SingleScene}
      schema={singleSceneSchema}
      defaultProps={{ sceneId: "S07_selin_scan" }}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      durationInFrames={60}
      calculateMetadata={({ props }) => ({
        durationInFrames: TIMELINE.find((s) => s.id === props.sceneId)?.durationInFrames ?? 60,
      })}
    />
    {/* YouTube kapak görseli: npm run kapak */}
    <Composition id="Kapak" component={Kapak} schema={kapakSchema} defaultProps={{ variant: "a" as const }} fps={FPS} width={1280} height={720} durationInFrames={1400} />
    {/* YouTube Shorts fragmanı (dikey): npm run shorts */}
    <Composition id="Fragman" component={Fragman} durationInFrames={FRAGMAN_DURATION} fps={FRAGMAN_FPS} width={1080} height={1920} />
    {/* Veri kontrol görünümü */}
    <Composition id="SceneDebug" component={SceneDebugView} durationInFrames={TOTAL_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
  </>
);
