import { interpolateColors } from "remotion";
import type { CameraMode } from "../../data/types";

/** "Iron-bow" tarzı termal palet: soğuk mor/mavi → kırmızı → sarı → beyaz. */
const T_STOPS = [-5, 8, 16, 21, 26, 31, 34.5, 37, 39.5];
const T_COLORS = ["#06001f", "#1d0657", "#3424a8", "#5a3ad0", "#c0186a", "#ff4a1c", "#ff9d00", "#ffe36b", "#ffffff"];

export const thermalColor = (celsius: number) => interpolateColors(celsius, T_STOPS, T_COLORS);

export const THERMAL_SCALE = { min: -5, max: 40, stops: T_STOPS, colors: T_COLORS };

export interface FigureColors {
  head: string;
  torso: string;
  limb: string;
  outline: string;
  /** termalde yumuşak ısı dağılımı için blur */
  blur: number;
}

/** Kişi renkleri: termalde sıcaklığa göre, diğer modlarda aydınlatmaya göre. */
export const figureColors = (mode: CameraMode, coreC = 36.6): FigureColors => {
  if (mode === "thermal") {
    return {
      head: thermalColor(coreC + 1.2),
      torso: thermalColor(coreC - 0.4),
      limb: thermalColor(coreC - 3.5),
      outline: "transparent",
      blur: 5,
    };
  }
  if (mode === "nightVision") {
    return { head: "#c9ffd3", torso: "#7fe59a", limb: "#5fc47a", outline: "#e6ffe9", blur: 0 };
  }
  return { head: "#2a3036", torso: "#1b2025", limb: "#161a1e", outline: "#4d5862", blur: 0 };
};

export const sceneBackground = (mode: CameraMode) => {
  if (mode === "thermal") return { top: thermalColor(-3), bottom: thermalColor(4), wall: thermalColor(1), floor: thermalColor(-1), detail: thermalColor(9) };
  if (mode === "nightVision") return { top: "#04140a", bottom: "#0f3a1c", wall: "#0b2a14", floor: "#123e1e", detail: "#2a7a42" };
  return { top: "#1a1f24", bottom: "#2b333a", wall: "#232a30", floor: "#30383f", detail: "#4a5560" };
};
