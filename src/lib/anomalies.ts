import { CANDIDATES, type Anomaly } from "../data/candidates";
import { TIMELINE, type TimedScene } from "../data/timeline";
import type { TelemetrySnapshot } from "../data/types";

export interface RevealedAnomaly extends Anomaly {
  revealAt: number; // sahne içi saniye; önceden görülmüşse 0
  isNew: boolean;
}

/** Bir sahnedeki adayın anomalilerini, önceki sahnelerde görülüp görülmediğine göre zamanlar. */
export const anomalyTimeline = (scene: TimedScene, tel: TelemetrySnapshot): RevealedAnomaly[] => {
  const seen = new Set<string>();
  for (const prev of TIMELINE.slice(0, scene.index)) {
    // Aynı adayın sadece aday bölümündeki önceki sahneleri "görülmüş" sayılır
    if (prev.act !== scene.act) continue;
    prev.candidateTelemetry.filter((p) => p.candidateId === tel.candidateId).forEach((p) => p.visibleAnomalies.forEach((a) => seen.add(a)));
  }
  const profile = CANDIDATES[tel.candidateId];
  const fresh = tel.visibleAnomalies.filter((id) => !seen.has(id));
  return tel.visibleAnomalies
    .map((id) => profile.anomalies.find((a) => a.id === id))
    .filter((a): a is Anomaly => !!a)
    .map((a) => {
      const isNew = !seen.has(a.id);
      const auto = 1.5 + fresh.indexOf(a.id) * Math.max(1.5, (scene.durationInSeconds - 6) / Math.max(1, fresh.length));
      return { ...a, isNew, revealAt: isNew ? tel.revealAt?.[a.id] ?? auto : 0 };
    });
};

export const SEVERITY_COLOR = {
  info: "#5fd6ff",
  warn: "#ffb020",
  critical: "#ff3b3b",
  clear: "#7dff9b",
} as const;
