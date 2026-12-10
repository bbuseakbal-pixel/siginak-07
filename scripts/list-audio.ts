// Gerekli tüm ses dosyalarını listeler ve public/ altında eksik olanları işaretler.
// Çalıştır: npm run audio:list
import { existsSync } from "node:fs";
import { join } from "node:path";
import { SCENES } from "../src/data/scenes";

const files = new Set<string>();
for (const s of SCENES) {
  if (s.audioFile) files.add(s.audioFile);
  if (s.music) files.add(s.music.file);
  s.sfx.forEach((f) => files.add(f.file));
}
let missing = 0;
for (const f of [...files].sort()) {
  const ok = existsSync(join("public", f));
  if (!ok) missing++;
  console.log(`${ok ? "✔" : "·"} public/${f}`);
}
console.log(`\n${files.size} dosya, ${missing} eksik (Aşama 2 bileşenleri eksik dosyaları sessizce atlayacak şekilde yazılacak).`);
