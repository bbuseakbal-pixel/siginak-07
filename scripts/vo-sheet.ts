// Seslendirme kayıt rehberi üretir: SESLENDIRME.md
// Çalıştır: npm run vo:sheet
import { writeFileSync } from "node:fs";
import { SCENES } from "../src/data/scenes";
import { TIMELINE } from "../src/data/timeline";

const WPS = 2.3; // saniyede kelime (altyazı zamanlamasıyla aynı)
const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${(s % 60).toFixed(1).padStart(4, "0")}`;
const out: string[] = [];
out.push("# SESLENDİRME KAYIT REHBERİ — Sığınak-07");
out.push("");
out.push("> Bu dosya `src/data/scenes.ts`'ten otomatik üretilir (`npm run vo:sheet`). Elle düzenleme; senaryo değişirse yeniden üret.");
out.push("");
out.push("Her sahne için **tek bir** `public/audio/vo/<SAHNE_ID>.mp3` dosyası hazırlanır. Dosya sahnenin 0. saniyesinde başlar;");
out.push("her replik aşağıdaki **başlangıç** saniyesinde duyulmalıdır. Repliklerin arası sessizlik olarak bırakılır.");
out.push("");
const speakers = new Map<string, number>();
let total = 0;
for (const s of SCENES) {
  const tl = TIMELINE.find((x) => x.id === s.id)!;
  const start = tl.startFrame / 60;
  out.push(`## ${s.id} — ${s.title}`);
  out.push("");
  out.push(`Dosya: \`public/audio/vo/${s.id}.mp3\` · Sahne süresi: **${s.durationInSeconds} sn** · Videoda: ${mmss(start)}`);
  out.push("");
  if (!s.intercomLines.length) {
    out.push("_Bu sahnede konuşma yok — dosya gerekmez._");
    out.push("");
    continue;
  }
  out.push("| Başlangıç | Konuşan | Replik | Ton | Yaklaşık süre |");
  out.push("|---:|---|---|---|---:|");
  for (const l of s.intercomLines) {
    const words = l.text.split(/\s+/).filter(Boolean).length;
    const dur = words / WPS;
    total += dur;
    speakers.set(l.speaker, (speakers.get(l.speaker) ?? 0) + 1);
    out.push(`| ${l.atSecond.toFixed(1)} sn | **${l.speaker}** | ${l.text.replace(/\|/g, "\\|")} | ${l.tone ?? ""} | ~${dur.toFixed(1)} sn |`);
  }
  out.push("");
}
out.splice(
  7,
  0,
  "## Konuşanlar",
  "",
  ...[...speakers].map(([k, n]) => `- **${k}** — ${n} replik`),
  "",
  `Toplam konuşma: yaklaşık ${Math.round(total / 60)} dakika.`,
  "",
);
writeFileSync("SESLENDIRME.md", out.join("\n"));
console.log(`SESLENDIRME.md yazıldı (${SCENES.length} sahne).`);
