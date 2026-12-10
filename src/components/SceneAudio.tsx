import React from "react";
import { Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import { AVAILABLE_AUDIO } from "../data/audioManifest";
import { useScene } from "../lib/SceneContext";

export const hasAudio = (file: string | null | undefined): file is string => !!file && AVAILABLE_AUDIO.has(file);

/** Sahnenin seslendirme + SFX katmanları (müzik, sahneler arası kesintisiz çalsın diye MusicBed'de). public/ altında olmayan dosyalar sessizce atlanır. */
export const SceneAudio: React.FC = () => {
  const { scene } = useScene();
  const { fps } = useVideoConfig();
  return (
    <>
      {hasAudio(scene.audioFile) ? <Audio src={staticFile(scene.audioFile)} volume={1} /> : null}
      {scene.sfx.map((cue, i) =>
        hasAudio(cue.file) ? (
          <Sequence key={`${cue.file}-${i}`} from={Math.round(cue.atSecond * fps)} layout="none">
            <Audio src={staticFile(cue.file)} volume={cue.volume ?? 1} loop={cue.loop} />
          </Sequence>
        ) : null,
      )}
    </>
  );
};
