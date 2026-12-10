import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { GlitchLayer } from "../components/Glitch";
import { SceneAudio } from "../components/SceneAudio";
import type { TimedScene } from "../data/timeline";
import { SceneProvider, useScene } from "../lib/SceneContext";
import { CctvBiometricLayout, CctvDossierLayout, DossierFullLayout, MosaicLayout, SpectrumLayout, SplitLayout } from "./CandidateLayouts";
import {
  AlarmBootLayout,
  DecisionLayout,
  EndCardLayout,
  FinalThermalLayout,
  HudFocusLayout,
  OutcomeTimelineLayout,
  RadioOnlyLayout,
  SchematicLayout,
  SealDoorLayout,
} from "./StoryLayouts";

const LAYOUTS: Record<TimedScene["layout"], React.FC> = {
  alarm_boot: AlarmBootLayout,
  hud_focus: HudFocusLayout,
  schematic: SchematicLayout,
  mosaic: MosaicLayout,
  cctv_dossier: CctvDossierLayout,
  cctv_biometric: CctvBiometricLayout,
  dossier_full: DossierFullLayout,
  spectrum: SpectrumLayout,
  split_cctv: SplitLayout,
  decision: DecisionLayout,
  outcome_timeline: OutcomeTimelineLayout,
  seal_door: SealDoorLayout,
  radio_only: RadioOnlyLayout,
  final_thermal: FinalThermalLayout,
  end_card: EndCardLayout,
};

/** Sahne girişi geçiş efekti (transitionIn). */
const TransitionIn: React.FC = () => {
  const { scene, t } = useScene();
  switch (scene.transitionIn) {
    case "glitch":
      return <GlitchLayer amount={t < 0.3 ? 1 - t / 0.3 : 0} seed={`tr-${scene.id}`} staticNoise={false} />;
    case "static":
      return <GlitchLayer amount={t < 0.5 ? 1 - t / 0.5 : 0} seed={`st-${scene.id}`} />;
    case "fade":
      return <AbsoluteFill style={{ background: "#000", opacity: interpolate(t, [0, 0.8], [1, 0], { extrapolateRight: "clamp" }) }} />;
    case "blackout":
      return <AbsoluteFill style={{ background: "#000", opacity: interpolate(t, [0, 0.25, 0.6], [1, 1, 0], { extrapolateRight: "clamp" }) }} />;
    case "vhs_rewind":
      return t < 1.2 ? (
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <GlitchLayer amount={1 - t / 1.2} seed={`vhs-${scene.id}`} />
          <AbsoluteFill
            style={{
              backgroundImage: "repeating-linear-gradient(to bottom, rgba(255,255,255,0.12) 0px, rgba(255,255,255,0) 6px, rgba(0,0,0,0) 40px)",
              transform: `translateY(${-((t * 2400) % 400)}px)`,
              opacity: 1 - t / 1.2,
            }}
          />
          <div style={{ position: "absolute", left: 80, top: 150, fontSize: 64, color: "#fff", fontFamily: "monospace", opacity: 1 - t / 1.2 }}>◀◀ GERİ SAR</div>
        </AbsoluteFill>
      ) : null;
    default:
      return null;
  }
};

export const SceneRenderer: React.FC<{ scene: TimedScene }> = ({ scene }) => {
  const Layout = LAYOUTS[scene.layout];
  return (
    <SceneProvider scene={scene}>
      <AbsoluteFill>
        <Layout />
        <TransitionIn />
        <SceneAudio />
      </AbsoluteFill>
    </SceneProvider>
  );
};
