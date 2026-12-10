import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Fontlar public/fonts altında yerel (internetsiz render). Türkçe karakterler
// (ğ, ş, İ, ı, ç, ö, ü) latin + latin-ext alt kümelerine dağılmış durumda.
const LATIN =
  "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD";
const LATIN_EXT =
  "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF";

const load = (family: string, file: string, weight: string) => {
  loadFont({ family, url: staticFile(`fonts/${file}-latin-${weight}-normal.woff2`), weight, unicodeRange: LATIN });
  loadFont({ family, url: staticFile(`fonts/${file}-latin-ext-${weight}-normal.woff2`), weight, unicodeRange: LATIN_EXT });
};
load("S07 Mono", "jetbrains-mono", "400");
load("S07 Mono", "jetbrains-mono", "700");
load("S07 Display", "chakra-petch", "500");
load("S07 Display", "chakra-petch", "700");

export const FONT_MONO = `"S07 Mono", "Courier New", monospace`;
export const FONT_DISPLAY = `"S07 Display", "S07 Mono", sans-serif`;

export const C = {
  bg: "#020504",
  panel: "rgba(6, 18, 12, 0.82)",
  panelBorder: "rgba(125, 255, 155, 0.28)",
  green: "#7dff9b",
  greenDim: "#2f6b40",
  greenDeep: "#0b1f13",
  amber: "#ffb020",
  red: "#ff3b3b",
  redDim: "#5a0d0d",
  cyan: "#5fd6ff",
  white: "#e8fff0",
  violet: "#b48cff",
} as const;

/** Konuşmacı → altyazı / dalga rengi */
export const SPEAKER_COLOR: Record<string, string> = {
  ANLATICI: "#e8fff0",
  SİSTEM: "#5fd6ff",
  SELİN: "#7fd1ff",
  MURAT: "#ffb347",
  TARIK: "#c6a0ff",
  ELİF: "#ff9ad5",
  HAKAN: "#d9d9d9",
  ZEYNEP: "#8affc1",
};

export const ALERT_COLOR = {
  NOMINAL: C.green,
  CAUTION: C.amber,
  CRITICAL: C.red,
  BREACH: C.red,
  SIMULATION: C.violet,
} as const;

/** Ana görüntü alanı geometrisi (MonitorShell içi). */
export const GEO = {
  top: 112,
  left: 40,
  right: 1880,
  bottom: 1040,
  camW: 1180,
  camH: 640,
  panelX: 1244,
} as const;
