# Sığınak-07 · Son Nöbetçi Sensin

Remotion (React/TypeScript) ile 1920x1080 @ 60 fps, ≈ 11:54 uzunluğunda gerilim/hayatta kalma simülasyonu videosu.

## Komutlar
| Komut | Ne yapar |
|---|---|
| `npm run dev` | Remotion Studio (canlı önizleme) |
| `npm run validate` | Sahne verisini doğrular (süreler, geri sayım, 48/50 → 50/50 kuralı, SCRIPT_TR.md eşleşmesi) |
| `npm run audio:list` | Gerekli ses dosyalarını ve eksik olanları listeler |
| `npm run build` | Tam video → `out/siginak07.mp4` |
| `npm run build:preview` | Yarı çözünürlükte hızlı önizleme |
| `npm run typecheck` | TypeScript kontrolü |
| `npm run stills` | Her sahneden bir kare → `out/stills/` (hızlı görsel kontrol) |
| `npm run render:scene -- out/s07.mp4 --props='{"sceneId":"S07_selin_scan"}'` | Tek sahne render |
| `npm run audio:manifest` | `public/audio` taraması (dev/build öncesi otomatik çalışır) |

**Ses:** Dosyaları `SCRIPT_TR.md` Ek C'deki adlarla `public/audio/{vo,sfx,music}` altına koy; `npm run audio:list` eksikleri gösterir. Ses yoksa video sessiz ama eksiksiz render olur; interkom dalgası replik zamanlarından sentezlenir. Seslendirme varsa dalga gerçek spektrumdan (`visualizeAudio`) çizilir.

**Fontlar:** JetBrains Mono + Chakra Petch `public/fonts` içinde yerel (Türkçe karakterli), render internet gerektirmez.

**Hazır Chromium kullanmak (CI/bulut):** `REMOTION_BROWSER_EXECUTABLE=/yol/chrome-headless-shell npm run build`

## Yapı
```
SCRIPT_TR.md                 Sahne sahne seslendirme/interkom senaryosu (SFX + tonlama)
src/data/types.ts            Veri modeli (Scene, HudState, TelemetrySnapshot …)
src/data/candidates.ts       5 adayın profili, gizli anomalileri ve gerçekleri
src/data/scenes.ts           36 sahnenin tamamı (tek doğruluk kaynağı)
src/data/timeline.ts         Kare hesapları, enterpolasyon ve saat biçimi yardımcıları
src/components/              MonitorShell, StatusBar, CRTOverlay, CCTVFeed (+ cctv/ figürler), BiometricScanner,
                             EKGTrace, IntercomWaveform, DossierPanel, SpectrumAnalyzer, BunkerSchematic,
                             DecisionScreen, OutcomeTimeline, FinalTwistView, Glitch, Subtitles, SceneAudio, MusicBed
src/scenes/                  SceneRenderer (layout → bileşen eşlemesi, giriş geçişleri) + düzenler
src/compositions/            Siginak07 (ana video), SingleScene ("Sahne"), SceneDebug
public/audio/{vo,sfx,music}  Ses dosyaları (isimler scenes.ts içinde)
```

Kompozisyonlar: `Siginak07` (ana video), `Sahne` (Studio'da sceneId seçerek tek sahne) ve `SceneDebug` (veri kontrol görünümü).

## Seslendirme hattı
- Ham kayıtlar: `assets/vo_raw/Sxx_n.mp3` (dosya adları `SESLENDIRME.md` / `Seslendirme_Senaryosu.pdf` ile aynı).
- `npm run vo:build` (sistemde ffmpeg gerekir): sessizlikleri kırpar, konuşana göre efekt uygular
  (anlatıcı temiz · SİSTEM robotik · adaylar interkom · S32/S33 telsiz), sahne başına
  `public/audio/vo/<SAHNE_ID>.mp3` üretir ve gerçek sürelere göre `src/data/voTimingData.ts`'i yazar.
- `src/data/voTiming.ts` bu süreleri sahnelere uygular: replikler kayda göre kayar, gerekirse sahne uzar,
  sfx / ekran yazıları / ipucu belirişleri aynı oranda kaydırılır. Senaryodaki planlanan zamanlar `RAW_SCENES`'te kalır.

## Efekt ve müzikler (sentez)

`public/audio/sfx/*.wav` (efektler) ve `public/audio/music/*.mp3` (60 sn döngülü 4 müzik)
`scripts/synth-audio.py` ile bilgisayarda sıfırdan üretilir (telifsiz; numpy + ffmpeg gerekir):

```bash
npm run audio:synth                         # hepsini yeniden üret
python3 scripts/synth-audio.py boom_deep    # yalnızca belirli dosyalar
```

Bunlar yer tutucudur: aynı adla gerçek bir kayıt koyarsanız (ör. `public/audio/sfx/boom_deep.wav`)
video onu kullanır. Müzik, replik sırasında otomatik olarak kısılır (`src/components/MusicBed.tsx`, `DUCK`).

### Sahne süreleri
`npm run vo:build` sahne sürelerini seslendirmeye göre yeniden hesaplar: replikler arası sessizlik
en fazla 2 sn (`MAX_GAP`), sahne son replikten ~1,6 sn sonra biter. Animasyonu sabit saniyelere bağlı
sahnelerin alt sınırları `scripts/build-vo.ts` içindeki `MIN_VISUAL` tablosundadır.
