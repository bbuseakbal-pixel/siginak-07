// Seslendirme hattı: assets/vo_raw/Sxx_n.mp3 → efektli, kırpılmış replikler → sahne başına tek dosya.
//  1) Her replikte baş/son sessizlik kırpılır, konuşana göre efekt uygulanır (anlatıcı temiz,
//     SİSTEM robotik, karakterler interkom, B2 telsizi daha bozuk), ses seviyesi eşitlenir.
//  2) Gerçek sürelere göre replik başlangıçları ve sahne süreleri hesaplanır → src/data/voTimingData.ts
//  3) Replikler bu zamanlarla tek dosyada birleştirilir → public/audio/vo/<SAHNE_ID>.mp3
// Gereken: sistemde ffmpeg + ffprobe. Çalıştır: npm run vo:build
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { RAW_SCENES } from "../src/data/scenes";
import type { IntercomLine } from "../src/data/types";

const RAW = "assets/vo_raw";
const TMP = "out/vo_proc";
const OUT = "public/audio/vo";
mkdirSync(TMP, { recursive: true });
mkdirSync(OUT, { recursive: true });

const GAP = 0.35; // ardışık replikler arası en az boşluk (sn)
const MAX_GAP = 2.0; // replikler arası en fazla sessizlik (sabit animasyonlu sahneler hariç)
const MAX_FIRST = 2.0; // ilk replik en geç bu saniyede başlar (sabit animasyonlu sahneler hariç)
const POST_VO = 1.6; // son replikten sonra sahnenin sürdüğü süre (nefes payı)
const POST_CUE = 1.8; // son efekt / ekran yazısı / ipucundan sonra kalan süre
// Animasyonu sahne düzeninde sabit saniyelere bağlı olan sahneler: bundan kısa olamaz.
const MIN_VISUAL: Record<string, number> = {
  S04_bunker: 21,
  S22_decision: 12,
  S24_wrong_selin: 22,
  S25_wrong_tarik: 26,
  S26_wrong_hakan: 17,
  S30_day2_zeynep: 16,
  S32_day3_b2: 19,
  S34_camb2_reveal: 21,
  S35_177days: 10,
};
// Bitiş kartı gibi süresi sabit kalması gereken sahneler.
const KEEP_RAW = new Set(["S36_endcard"]);

// Sahnedeki zamanlı olayların (replikler hariç) saniyeleri.
const cueTimes = (v: unknown, out: number[] = []): number[] => {
  if (Array.isArray(v)) v.forEach((x) => cueTimes(x, out));
  else if (v && typeof v === "object")
    for (const [k, x] of Object.entries(v)) {
      if (k === "intercomLines") continue;
      if (k === "atSecond" && typeof x === "number") out.push(x);
      else if (k === "revealAt" && x && typeof x === "object") out.push(...Object.values(x as Record<string, number>));
      else cueTimes(x, out);
    }
  return out;
};
const OVERLAP_SCENES = new Set(["S21_pressure"]); // adayların üst üste bağırdığı sahne
const RADIO_SCENES = new Set(["S32_day3_b2", "S33_radio_scream"]);

const TRIM =
  "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,areverse," +
  "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse";
// Efekt zincirleri: pre = konuşmaya uygulanan filtre, noise = altına karışan hat cızırtısı, post = seviye eşitleme.
interface Fx {
  pre: string;
  noise?: string;
  post: string;
}
const FX: Record<"narrator" | "system" | "intercom" | "radio", Fx> = {
  narrator: { pre: "highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=10:release=200", post: "loudnorm=I=-16:TP=-1.5:LRA=7" },
  system: {
    pre: "highpass=f=200,lowpass=f=6500,flanger=delay=2:depth=2:speed=0.4:width=60,aecho=0.8:0.6:7|14|23:0.45|0.3|0.18,acompressor=threshold=-18dB:ratio=5",
    post: "loudnorm=I=-18:TP=-1.5:LRA=5",
  },
  intercom: {
    pre: "highpass=f=380,lowpass=f=3100,acrusher=bits=9:mix=0.22:mode=log,acompressor=threshold=-22dB:ratio=6:attack=5:release=120",
    noise: "anoisesrc=c=pink:a=0.012:r=48000,highpass=f=600,lowpass=f=3500",
    post: "loudnorm=I=-17:TP=-1.5:LRA=6",
  },
  radio: {
    pre: "highpass=f=550,lowpass=f=2600,acrusher=bits=6:mix=0.38:mode=log,acompressor=threshold=-24dB:ratio=9",
    noise: "anoisesrc=c=white:a=0.03:r=48000,highpass=f=700,lowpass=f=4000,tremolo=f=7:d=0.5",
    post: "loudnorm=I=-17:TP=-1.5:LRA=5",
  },
};

const fxFor = (sceneId: string, l: IntercomLine) =>
  l.speaker === "ANLATICI" ? FX.narrator : l.speaker === "SİSTEM" ? FX.system : RADIO_SCENES.has(sceneId) ? FX.radio : FX.intercom;

const fxGraph = (fx: Fx) =>
  fx.noise
    ? `[0:a]${TRIM},aresample=48000,${fx.pre}[v];${fx.noise}[n];[v][n]amix=inputs=2:duration=first:normalize=0,${fx.post},aresample=48000[o]`
    : `[0:a]${TRIM},${fx.pre},${fx.post},aresample=48000[o]`;

const ff = (args: string[]) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], { stdio: ["ignore", "ignore", "inherit"] });
const duration = (f: string) =>
  Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString().trim());
const r2 = (n: number) => Math.round(n * 100) / 100;

const timing: Record<string, { duration: number; starts: number[]; durs: number[] }> = {};
const report: string[] = [];
let missing = 0;

for (const s of RAW_SCENES) {
  if (!s.intercomLines.length) continue;
  const pre = s.id.split("_")[0];
  const files: string[] = [];
  const durs: number[] = [];
  for (const [i, l] of s.intercomLines.entries()) {
    const src = join(RAW, `${pre}_${i + 1}.mp3`);
    if (!existsSync(src)) {
      missing++;
      console.warn(`! eksik: ${src}`);
      break;
    }
    const dst = join(TMP, `${pre}_${i + 1}.wav`);
    ff(["-i", src, "-filter_complex", fxGraph(fxFor(s.id, l)), "-map", "[o]", "-ac", "1", dst]);
    files.push(dst);
    durs.push(r2(duration(dst)));
  }
  if (files.length !== s.intercomLines.length) continue;

  // Başlangıçlar: planlanan saniyeden önce değil, önceki replik bitmeden değil.
  const starts: number[] = [];
  s.intercomLines.forEach((l, i) => {
    const free = !(s.id in MIN_VISUAL); // sahne düzeni sabit saniyelere bağlı değil → boşluk sıkıştırılabilir
    if (i === 0) return starts.push(free ? Math.min(l.atSecond, MAX_FIRST) : l.atSecond);
    const prevEnd = Math.max(...starts.map((st, k) => st + durs[k]));
    const overlap = OVERLAP_SCENES.has(s.id) && l.speaker !== "ANLATICI" && l.speaker !== "SİSTEM";
    const earliest = overlap ? starts[i - 1] + Math.min(0.9, durs[i - 1] * 0.6) : prevEnd + GAP;
    // Planlanan saniye, önceki replikle aradaki boşluk korunarak (en fazla MAX_GAP) sıkıştırılır.
    const planned = free ? Math.min(l.atSecond + (starts[i - 1] - s.intercomLines[i - 1].atSecond), Math.max(earliest, prevEnd + MAX_GAP)) : l.atSecond;
    starts.push(r2(Math.max(planned, earliest)));
  });
  const lastEnd = Math.max(...starts.map((st, i) => st + durs[i]));
  // Sahne süresi: konuşma bittikten kısa süre sonra biter; son replikten sonraki olaylar
  // (voTiming.ts'teki gibi) son replikle aynı miktarda kaydırılır ve onlara da yer bırakılır.
  const n = s.intercomLines.length;
  const shift = starts[n - 1] - s.intercomLines[n - 1].atSecond;
  const lastCue = Math.max(0, ...cueTimes(s).filter((t) => t > s.intercomLines[n - 1].atSecond).map((t) => t + shift));
  const want = Math.max(lastEnd + POST_VO, lastCue > 0 ? lastCue + POST_CUE : 0, MIN_VISUAL[s.id] ?? 0);
  const sceneDur = KEEP_RAW.has(s.id) ? Math.max(s.durationInSeconds, Math.ceil((lastEnd + POST_VO) * 2) / 2) : Math.ceil(want * 2) / 2;
  timing[s.id] = { duration: sceneDur, starts, durs };
  if (sceneDur !== s.durationInSeconds) report.push(`${s.id}: ${s.durationInSeconds} → ${sceneDur} sn`);

  // Sahne dosyası
  const inputs = files.flatMap((f) => ["-i", f]);
  const chains = files.map((_, i) => `[${i}]adelay=${Math.round(starts[i] * 1000)}:all=1[a${i}]`).join(";");
  const mix = `${files.map((_, i) => `[a${i}]`).join("")}amix=inputs=${files.length}:normalize=0:dropout_transition=0,apad=whole_dur=${sceneDur},atrim=0:${sceneDur}[out]`;
  ff([...inputs, "-filter_complex", `${chains};${mix}`, "-map", "[out]", "-ar", "48000", "-ac", "1", "-b:a", "160k", join(OUT, `${s.id}.mp3`)]);
  console.log(`✓ ${s.id}  (${files.length} replik, ${sceneDur} sn)`);
}

writeFileSync(
  "src/data/voTimingData.ts",
  `// OTOMATİK ÜRETİLİR — scripts/build-vo.ts. Elle düzenleme.\nexport const VO_TIMING: Record<string, { duration: number; starts: number[]; durs: number[] }> = ${JSON.stringify(timing, null, 2)};\n`,
);
console.log(`\nSüresi değişen sahneler:\n${report.join("\n") || "(yok)"}`);
if (missing) console.log(`\n${missing} eksik replik — o sahneler atlandı.`);
