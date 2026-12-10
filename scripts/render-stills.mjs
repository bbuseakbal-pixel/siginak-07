// Her sahneden (veya verilen sahnelerden) belirli anlarda kare alır — görsel kontrol için.
// Kullanım: node scripts/render-stills.mjs <çıktıKlasörü> [ölçek] [SAHNE_ID@saniye ...]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
import fs from "node:fs";

const [outDir = "out/stills", scaleArg = "0.5", ...picks] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const browserExecutable = process.env.REMOTION_BROWSER_EXECUTABLE ?? null;
const comp = await selectComposition({ serveUrl, id: "Siginak07", browserExecutable });

// Zaman çizelgesini kompozisyondan bağımsız hesapla
const { TIMELINE } = await import(path.resolve("out/.timeline.mjs")).catch(() => ({ TIMELINE: null }));
const timeline = TIMELINE ?? JSON.parse(fs.readFileSync("out/.timeline.json", "utf8"));
const targets = picks.length
  ? picks.map((p) => {
      const [id, sec] = p.split("@");
      const s = timeline.find((x) => x.id === id);
      return { id: `${id}@${sec}`, frame: s.startFrame + Math.round(Number(sec) * 60) };
    })
  : timeline.map((s) => ({ id: s.id, frame: s.startFrame + Math.round(s.durationInFrames * 0.6) }));

for (const t of targets) {
  await renderStill({ composition: comp, serveUrl, frame: t.frame, output: path.join(outDir, `${t.id}.png`), scale: Number(scaleArg), browserExecutable });
  console.log("✓", t.id);
}
