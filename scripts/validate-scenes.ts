// Sahne verisini doğrular: süre bütçesi, geri sayım sürekliliği,
// anomali kimlikleri, konuşma hızı, toplam süre.
// Çalıştır: npm run validate
import { readFileSync } from "node:fs";
import { CANDIDATES } from "../src/data/candidates";
import { SCENES } from "../src/data/scenes";
import { formatClock, TIMELINE, TOTAL_SECONDS } from "../src/data/timeline";

const WORDS_PER_SECOND = 2.3; // Türkçe gerilim anlatımı için rahat tempo
let errors = 0;
let warnings = 0;
const err = (m: string) => (errors++, console.log(`  ✖ ${m}`));
const warn = (m: string) => (warnings++, console.log(`  ⚠ ${m}`));

const ids = new Set<string>();
const anomalyIds = new Set(Object.values(CANDIDATES).flatMap((c) => c.anomalies.map((a) => a.id)));

console.log("\nSIĞINAK-07 · sahne doğrulama\n");
console.log("ID".padEnd(22), "BAŞL.", " SÜRE", " KELİME", " W/S", " GERİ SAYIM");

let lastCountdownTo: number | null = null;
for (const s of TIMELINE) {
  if (ids.has(s.id)) err(`${s.id}: tekrar eden id`);
  ids.add(s.id);

  const spoken = s.intercomLines.length
    ? s.intercomLines.map((l) => l.text).join(" ")
    : s.narrationText;
  const words = spoken.split(/\s+/).filter(Boolean).length;
  const wps = words / s.durationInSeconds;
  const cd = s.hudState.countdown;
  console.log(
    s.id.padEnd(22),
    formatClock(s.startSecond),
    String(s.durationInSeconds).padStart(5),
    String(words).padStart(7),
    wps.toFixed(2).padStart(5),
    cd ? ` ${formatClock(cd.from)} → ${formatClock(cd.to)}${s.hudState.countdownFrozen ? " (donuk)" : ""}` : "  —",
  );

  if (wps > WORDS_PER_SECOND) warn(`${s.id}: konuşma yoğun (${wps.toFixed(2)} kelime/sn > ${WORDS_PER_SECOND})`);
  if (!s.intercomLines.some((l) => l.speaker === "ANLATICI") && s.narrationText)
    err(`${s.id}: narrationText var ama intercomLines'ta ANLATICI satırı yok (seslendirme listesine girmez)`);
  for (const l of s.intercomLines) if (l.atSecond >= s.durationInSeconds) err(`${s.id}: '${l.speaker}' satırı sahne süresini aşıyor`);
  for (const t of s.onScreenText) if (t.atSecond >= s.durationInSeconds) err(`${s.id}: ekran yazısı '${t.text}' süreyi aşıyor`);
  for (const f of s.sfx) if (f.atSecond >= s.durationInSeconds) err(`${s.id}: sfx ${f.file} süreyi aşıyor`);
  for (const t of s.candidateTelemetry)
    for (const a of t.visibleAnomalies) if (!anomalyIds.has(a)) err(`${s.id}: bilinmeyen anomali '${a}'`);

  // Geri sayım sürekliliği (donmamış, çalışan sayaçlar)
  if (cd && !s.hudState.countdownFrozen) {
    if (cd.to > cd.from) err(`${s.id}: geri sayım artıyor`);
    if (lastCountdownTo !== null && cd.from !== lastCountdownTo) err(`${s.id}: geri sayım süreksiz (${lastCountdownTo} → ${cd.from})`);
    lastCountdownTo = cd.to;
  }
}

// SCRIPT_TR.md ile metin eşleşmesi
const md = readFileSync("SCRIPT_TR.md", "utf8").replace(/\s+/g, " ");
for (const s of SCENES) {
  const narr = s.intercomLines.filter((l) => l.speaker === "ANLATICI").map((l) => l.text).join(" ");
  if (narr && narr !== s.narrationText) err(`${s.id}: ANLATICI satırları narrationText ile aynı değil`);
  if (!md.includes(`### ${s.id}`)) err(`${s.id}: SCRIPT_TR.md içinde başlık yok`);
  for (const l of s.intercomLines) if (!md.includes(l.text)) err(`${s.id}: '${l.text.slice(0, 40)}…' SCRIPT_TR.md içinde birebir yok`);
}

// Hikâye kuralları
const sealIdx = SCENES.findIndex((s) => s.id === "S28_seal");
SCENES.forEach((s, i) => {
  if (s.act <= 3 && s.hudState.capacity !== "48/50") err(`${s.id}: mühürden önce kapasite 48/50 olmalı`);
  if (i >= sealIdx && s.hudState.capacity !== "50/50") err(`${s.id}: mühürden sonra kapasite 50/50 olmalı`);
});
const final = SCENES.find((s) => s.id === "S35_177days");
if (final?.hudState.daysUntilOpen !== 177) err("Final: açılışa 177 gün olmalı");

console.log(`\nToplam: ${SCENES.length} sahne · ${formatClock(TOTAL_SECONDS)} (${TOTAL_SECONDS} sn) · ${TOTAL_SECONDS * 60} kare @60fps`);
if (TOTAL_SECONDS < 600 || TOTAL_SECONDS > 720) warn("Toplam süre 10–12 dk hedefi dışında");
console.log(`Sonuç: ${errors} hata, ${warnings} uyarı\n`);
process.exit(errors ? 1 : 0);
