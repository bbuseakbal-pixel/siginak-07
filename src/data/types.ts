// ─────────────────────────────────────────────────────────────
// SIĞINAK-07 · Veri modeli
// Tüm sahneler bu tiplerle tanımlanır; UI bileşenleri (Aşama 2)
// yalnızca bu veriyi okuyarak çizim yapar.
// ─────────────────────────────────────────────────────────────

export type CameraId =
  | "CAM-01"
  | "CAM-02"
  | "CAM-03"
  | "CAM-04"
  | "CAM-05"
  | "CAM-B1-FILTRE"
  | "CAM-B1-SERA"
  | "CAM-B2-KAPI"
  | "CAM-B2" // gizli alt kat termal kamera (finalde ilk kez açılır)
  | "CAM-KONTROL"
  | "MOSAIC" // 5'li ızgara
  | "SPLIT_03_05" // CAM-03 | CAM-05 yan yana
  | "SCHEMATIC" // sığınak kesit şeması
  | "NONE";

export type CameraMode = "normal" | "nightVision" | "thermal" | "static" | "offline";

export type CandidateId = "selin" | "murat" | "tarik_elif" | "hakan" | "zeynep";

export type SceneKind =
  | "hook"
  | "briefing"
  | "candidate"
  | "pressure"
  | "decision"
  | "outcome_wrong"
  | "outcome_correct"
  | "final_twist"
  | "end_card";

/** Aşama 2'de hangi ana görünümün çizileceğini belirler. */
export type SceneLayout =
  | "alarm_boot" // CRT açılışı + alarm
  | "hud_focus" // üst bar / kapasite odaklı
  | "schematic" // sığınak kesit şeması
  | "mosaic" // 5 kamera
  | "cctv_dossier" // tek kamera + sağda dosya paneli
  | "cctv_biometric" // tek kamera + EKG/termal panel
  | "dossier_full" // tam ekran dosya / veritabanı
  | "spectrum" // telsiz spektrum analizörü
  | "split_cctv" // iki kamera yan yana
  | "decision" // DecisionScreen
  | "outcome_timeline" // OutcomeTimeline
  | "seal_door" // kapı mühürleme animasyonu
  | "radio_only" // sadece telsiz dalga formu
  | "final_thermal" // FinalTwistView (CAM-B2)
  | "end_card";

export type Transition = "cut" | "glitch" | "static" | "fade" | "blackout" | "vhs_rewind" | "crt_off";

export type AlertLevel = "NOMINAL" | "CAUTION" | "CRITICAL" | "BREACH" | "SIMULATION";

export type SealStatus = "ACIK" | "MUHURLENIYOR" | "MUHURLENDI";

/** Bir sahne boyunca from → to arasında doğrusal (veya bileşenin seçtiği easing ile) değişen değer. */
export interface Range {
  from: number;
  to: number;
  /** Değişimin sahne başından itibaren kaç saniyede tamamlanacağı (yoksa sahne boyunca). */
  untilSecond?: number;
}

export interface HudState {
  /** Üst barda görünen kapasite. Hikâye boyunca "48/50", mühürden sonra "50/50". */
  capacity: string;
  /** Kısa süreli (kare bazlı) glitch ile gösterilecek alternatif değer, örn. finaldeki "3/50". */
  capacityGlitch?: { value: string; atSecond: number; frames: number };
  capacityAlert: boolean;
  /** Oksijen yüzdesi. */
  oxygen: Range;
  /** CO2 ppm. */
  co2Ppm: Range;
  /** Hikâye içi geri sayım (saniye). null = gösterilmez (mühürlendi). */
  countdown: Range | null;
  /** Geri sayım dondurulmuş mu (simülasyon modu). */
  countdownFrozen?: boolean;
  sealStatus: SealStatus;
  /** Kapının açılmasına kalan gün (mühürden sonra). */
  daysUntilOpen: number | null;
  /** Erzak göstergesi (gün). */
  supplyDays: Range;
  /** Hikâye içi gün sayacı, örn. "GÜN 003". */
  dayLabel?: string;
  alertLevel: AlertLevel;
  /** Kısa süreli gizli ipucu satırları (yeniden izleme tohumları). */
  hiddenFlickers?: { label: string; value: string; atSecond: number; frames: number }[];
}

export type AnomalySeverity = "info" | "warn" | "critical" | "clear";

export interface TelemetrySnapshot {
  candidateId: CandidateId;
  /** Ana kişinin nabzı. */
  bpm: Range;
  /** İkinci kişi (yalnızca CAM-03 / Elif). */
  secondaryBpm?: Range;
  ekgPattern: "normal" | "tachy" | "flat_calm" | "irregular" | "chaotic";
  /** Gövde ortalama sıcaklığı (°C). */
  thermalCoreC: number;
  /** Solunum (nefes/dk). */
  respiration: Range;
  respirationIrregular: boolean;
  /** Patojen taraması yüzdesi; null = henüz taranmadı. */
  pathogenPercent: number | null;
  /** Tarama ilerlemesi (0–100). */
  scanProgress: Range;
  /** Bu sahnede görünür hale gelen anomali kimlikleri (candidates.ts içindeki anomalies[].id). */
  visibleAnomalies: string[];
  /** Yeni görünen anomalilerin sahne içi çıkış saniyesi (yoksa otomatik dağıtılır). */
  revealAt?: Record<string, number>;
  /** Ekranda pop-up olarak çıkan, cevabı vermeyen gizli anomali uyarısı. */
  hiddenAnomalyAlert?: string;
}

export interface IntercomLine {
  speaker: "ANLATICI" | "SİSTEM" | "SELİN" | "MURAT" | "TARIK" | "ELİF" | "HAKAN" | "ZEYNEP";
  text: string;
  /** Sahne başına göre yaklaşık başlangıç saniyesi (seslendirme sonrası hassas ayar yapılır). */
  atSecond: number;
  /** Tonlama notu. */
  tone?: string;
  /** Gerçek kaydın süresi (sn); seslendirme eklendiğinde voTiming doldurur. */
  duration?: number;
}

export interface SfxCue {
  file: string; // public/audio/sfx/ altına göre
  atSecond: number;
  volume?: number;
  loop?: boolean;
}

export interface OnScreenText {
  text: string;
  atSecond: number;
  durationSeconds?: number;
  style: "title" | "label" | "warning" | "critical" | "typewriter" | "day_stamp" | "subtitle_cta";
}

export interface Scene {
  id: string;
  act: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  kind: SceneKind;
  title: string;
  durationInSeconds: number;
  layout: SceneLayout;
  activeCamera: CameraId;
  cameraMode: CameraMode;
  /** Sahne içinde kamera modu değişimi (örn. gece görüşü → termal). İlk eleman başlangıç modu değilse cameraMode başlangıçtır. */
  modeSwitches?: { atSecond: number; mode: CameraMode }[];
  /** Ekranda görünen ikincil kameralar (mozaik / split). */
  secondaryCameras?: CameraId[];
  transitionIn: Transition;
  /** Anlatıcı metni (SCRIPT_TR.md ile birebir). */
  narrationText: string;
  /** Sistem + karakter replikleri (interkom/telsiz). */
  intercomLines: IntercomLine[];
  hudState: HudState;
  candidateTelemetry: TelemetrySnapshot[];
  onScreenText: OnScreenText[];
  /** Sahnenin birleşik seslendirme dosyası (public/ altına göre). Dosya yoksa sessiz devam edilir. */
  audioFile: string | null;
  sfx: SfxCue[];
  music: { file: string; volume: number } | null;
  /** Yanlış/doğru seçim simülasyonu ise ilgili adaylar. */
  outcomeFor?: CandidateId[];
  /** Kurgu/animasyon notu (Aşama 2 için). */
  directorNote?: string;
}
