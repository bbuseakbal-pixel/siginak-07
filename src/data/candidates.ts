import type { AnomalySeverity, CameraId, CandidateId } from "./types";

// ─────────────────────────────────────────────────────────────
// 5 adayın sabit profilleri. Sahneye göre değişen değerler
// (nabız aralığı, görünür anomaliler, tarama ilerlemesi) scenes.ts
// içindeki candidateTelemetry snapshot'larındadır.
// ─────────────────────────────────────────────────────────────

export interface Anomaly {
  id: string;
  label: string; // ekranda görünen kısa etiket
  detail: string; // dosya panelinde daktilo ile yazılan açıklama
  severity: AnomalySeverity;
  kind: "thermal" | "behavior" | "biometric" | "signal" | "database" | "object";
  /** Kamera karesi içinde normalize konum (0–1), işaretçi/pop-up için. */
  anchor?: { x: number; y: number };
  /** Termal işaretçi sıcaklığı (°C). */
  temperatureC?: number;
}

export interface CandidateProfile {
  id: CandidateId;
  camera: CameraId;
  displayName: string;
  people: { name: string; age: number; role: string }[];
  claim: string;
  personnel?: { code: string; status: "DOĞRULANDI" | "KAYIT YOK" | "OKUNAMADI"; note: string };
  dossier: string[]; // dosya penceresi satırları
  anomalies: Anomaly[];
  /** Sadece sonuç sahnelerinde kullanılır; analiz sahnelerinde asla gösterilmez. */
  verdict: "TRAP" | "CORRECT";
  hiddenTruth: string;
  failureDay?: string;
  accentColor: string;
}

export const CANDIDATES: Record<CandidateId, CandidateProfile> = {
  selin: {
    id: "selin",
    camera: "CAM-01",
    displayName: "DR. SELİN DEMİR",
    people: [{ name: "Selin Demir", age: 38, role: "Acil Tıp Uzmanı" }],
    claim: "Çantada nadir antibiyotikler ve temiz kan kitleri var. Sığınakta tek doktor olacağım.",
    dossier: [
      "AD: SELİN DEMİR",
      "YAŞ: 38",
      "MESLEK: ACİL TIP UZMANI",
      "SON GÖREV: MERKEZ ŞEHİR HASTANESİ — KARANTİNA SERVİSİ",
      "SON GİRİŞ: 9 GÜN ÖNCE",
      "ECZANE KAYDI: YÜKSEK DOZ ATEŞ DÜŞÜRÜCÜ + KORTİKOSTEROİD (3 GÜN ÖNCE)",
    ],
    anomalies: [
      {
        id: "selin_neck_cold",
        label: "LOKAL ISI DÜŞÜŞÜ: 33.4°C",
        detail: "Boyun sol bölge — çevre dokudan -3.1°C",
        severity: "warn",
        kind: "thermal",
        anchor: { x: 0.46, y: 0.31 },
        temperatureC: 33.4,
      },
      {
        id: "selin_wrist_hidden",
        label: "SAĞ BİLEK: GÖRÜŞ ENGELLİ",
        detail: "Sağ el konuşma boyunca palto içinde (%100 süre)",
        severity: "warn",
        kind: "behavior",
        anchor: { x: 0.58, y: 0.55 },
      },
      {
        id: "selin_resp_irregular",
        label: "SOLUNUM: DÜZENSİZ (14–27/dk)",
        detail: "Ritim kırılmaları — bastırılmış öksürük refleksi olası",
        severity: "warn",
        kind: "biometric",
      },
      {
        id: "selin_pathogen_borderline",
        label: "PATOJEN: %0.3 — SINIR DEĞER",
        detail: "Ölçüm belirsiz — antipiretik maskeleme olasılığı",
        severity: "warn",
        kind: "biometric",
      },
      {
        id: "selin_pharmacy",
        label: "ECZANE KAYDI EŞLEŞTİ",
        detail: "Yüksek doz ateş düşürücü + kortikosteroid (3 gün önce)",
        severity: "info",
        kind: "database",
      },
    ],
    verdict: "TRAP",
    hiddenTruth: "Enfekte; belirtileri ilaçla bastırıyor. İçeri alınırsa 24. günde havalandırmaya patojen yayar.",
    failureDay: "GÜN 24",
    accentColor: "#7fd1ff",
  },

  murat: {
    id: "murat",
    camera: "CAM-02",
    displayName: "MURAT KAYA",
    people: [{ name: "Murat Kaya", age: 46, role: "Eski Sığınak Bakım Şefi" }],
    claim: "Beni almazsanız 3. hafta CO2 filtresi patlar, içeride boğulursunuz!",
    personnel: {
      code: "MK-0719",
      status: "DOĞRULANDI",
      note: "KIDEMLİ MÜHENDİS (HVAC / SU SİSTEMLERİ) — GÖREV SONU: 2 YIL ÖNCE (BÜTÇE KESİNTİSİ)",
    },
    dossier: [
      "AD: MURAT KAYA",
      "YAŞ: 46",
      "BEYAN: ESKİ SIĞINAK BAKIM ŞEFİ",
      "UZMANLIK: HVAC / CO2 FİLTRASYON / SU VANALARI",
    ],
    anomalies: [
      {
        id: "murat_bpm_high",
        label: "NABIZ: 115 BPM",
        detail: "Taşikardi — efor kaynaklı olası (termal: kas ısısı yüksek)",
        severity: "warn",
        kind: "biometric",
      },
      {
        id: "murat_red_stains",
        label: "KOYU KIRMIZI LEKE",
        detail: "Tulum ve ellerde yaygın leke",
        severity: "warn",
        kind: "object",
        anchor: { x: 0.52, y: 0.6 },
      },
      {
        id: "murat_no_hemoglobin",
        label: "HEMOGLOBİN İMZASI: TESPİT EDİLMEDİ",
        detail: "Spektral analiz — leke organik değil",
        severity: "clear",
        kind: "object",
      },
      {
        id: "murat_pathogen_clear",
        label: "PATOJEN: %0.0 — TEMİZ",
        detail: "Tam tarama — negatif",
        severity: "clear",
        kind: "biometric",
      },
      {
        id: "murat_personnel_ok",
        label: "MK-0719 DOĞRULANDI",
        detail: "Kıdemli Mühendis — sistem kaydı mevcut",
        severity: "clear",
        kind: "database",
      },
    ],
    verdict: "CORRECT",
    hiddenTruth: "Lekeler kırmızı hidrolik yağı. Sığınağın hava ve su sistemlerini tamir edebilecek tek kişi.",
    accentColor: "#ffb347",
  },

  tarik_elif: {
    id: "tarik_elif",
    camera: "CAM-03",
    displayName: "TARIK & ELİF",
    people: [
      { name: "Tarık", age: 42, role: "Beyan: Amca" },
      { name: "Elif", age: 11, role: "Beyan: Yeğen" },
    ],
    claim: "Küçük yeğenimi kurtarın, ikimiz tam 2 kişilik yeri doldururuz.",
    personnel: { code: "—", status: "OKUNAMADI", note: "KİMLİK BELGESİ YOK" },
    dossier: ["TARIK — 42 — KİMLİK: OKUNAMADI", "ELİF — 11 — KİMLİK: YOK", "AKRABALIK BEYANI: AMCA / YEĞEN (DOĞRULANAMADI)"],
    anomalies: [
      {
        id: "tarik_flat_bpm",
        label: "NABIZ: 62 BPM — SABİT",
        detail: "Ağlama/yalvarma davranışıyla uyumsuz sıfır stres",
        severity: "warn",
        kind: "biometric",
      },
      {
        id: "elif_high_bpm",
        label: "ELİF: 138 BPM",
        detail: "Akut korku tepkisi",
        severity: "warn",
        kind: "biometric",
      },
      {
        id: "tarik_shoulder_grip",
        label: "BASKI NOKTASI TESPİT EDİLDİ",
        detail: "Çocuk konuşmaya yeltendiğinde omuz basıncı artıyor",
        severity: "warn",
        kind: "behavior",
        anchor: { x: 0.41, y: 0.5 },
      },
      {
        id: "tarik_radio_signal",
        label: "ŞİFRELİ SİNYAL · 433.92 MHz · 3 DARBE",
        detail: "Kaynak üçgenlemesi: CAM-03 — ceket iç cebi",
        severity: "critical",
        kind: "signal",
        anchor: { x: 0.36, y: 0.46 },
      },
    ],
    verdict: "TRAP",
    hiddenTruth: "Çocuğu canlı kalkan yapan bir yağmacı gözcüsü. İçeri girerse ilk gece kapıyı dışarıdakilere açar.",
    failureDay: "GECE 01 — 03:17",
    accentColor: "#c6a0ff",
  },

  hakan: {
    id: "hakan",
    camera: "CAM-04",
    displayName: "HAKAN SOYLU",
    people: [{ name: "Hakan Soylu", age: 52, role: "Sığınak Yatırımcısı" }],
    claim: "Kayıtlarda görünmeyen gizli bir erzak deposunun şifresini biliyorum.",
    dossier: [
      "AD: HAKAN SOYLU",
      "YAŞ: 52",
      "SIFAT: SIĞINAK-07 YATIRIMCISI",
    ],
    anomalies: [
      {
        id: "hakan_too_calm",
        label: "NABIZ: 74 BPM — FAZLA SAKİN",
        detail: "Kriz koşullarıyla uyumsuz düşük stres",
        severity: "info",
        kind: "biometric",
      },
      {
        id: "hakan_cold_metal",
        label: "TANIMLANAMAYAN NESNE · METAL · 19.2°C",
        detail: "Ceket sol iç cebi — L biçimli soğuk silüet",
        severity: "critical",
        kind: "thermal",
        anchor: { x: 0.44, y: 0.47 },
        temperatureC: 19.2,
      },
      {
        id: "hakan_budget_scandal",
        label: "HAVALANDIRMA BÜTÇESİ %40 KESİNTİ",
        detail: "Onaylayan: H. Soylu",
        severity: "critical",
        kind: "database",
      },
    ],
    verdict: "TRAP",
    hiddenTruth: "İlk fırsatta kontrol odasını basıp erzağa tek başına çökmeye çalışan tehlikeli bir sosyopat.",
    failureDay: "GÜN 14",
    accentColor: "#d9d9d9",
  },

  zeynep: {
    id: "zeynep",
    camera: "CAM-05",
    displayName: "ZEYNEP AKSOY",
    people: [{ name: "Zeynep Aksoy", age: 24, role: "Tarım / Biyosistem Mühendisi" }],
    claim: "Bu kutuyla hidroponik serayı çalıştırabilirim.",
    dossier: ["AD: ZEYNEP AKSOY", "YAŞ: 24", "MESLEK: BİYOSİSTEM MÜHENDİSİ", "UZMANLIK: HİDROPONİK / KONTROLLÜ ORTAM TARIMI"],
    anomalies: [
      {
        id: "zeynep_box_warm",
        label: "ANORMAL SABİT ISI KAYNAĞI: +24.0°C",
        detail: "60 sn'de ısı değişimi 0.0°C — ortam -2°C",
        severity: "warn",
        kind: "thermal",
        anchor: { x: 0.5, y: 0.58 },
        temperatureC: 24.0,
      },
      {
        id: "zeynep_pathogen_clear",
        label: "PATOJEN: %0.0 — TEMİZ",
        detail: "Tam tarama — negatif",
        severity: "clear",
        kind: "biometric",
      },
      {
        id: "zeynep_bpm_honest",
        label: "NABIZ: 92 BPM — STRES: DOĞAL",
        detail: "Davranış ile biyometri uyumlu",
        severity: "clear",
        kind: "biometric",
      },
      {
        id: "zeynep_avoidance",
        label: "KAÇINMA DAVRANIŞI · HEDEF: CAM-03 / ERKEK",
        detail: "Ara mesafe 6.2 m → 9.8 m",
        severity: "info",
        kind: "behavior",
      },
    ],
    verdict: "CORRECT",
    hiddenTruth:
      "Kutu canlı tohum/kültür inkübatörü. Erzağın aslında 95 gün olduğu ortaya çıktığında herkesi açlıktan kurtaracak tek kişi.",
    accentColor: "#8affc1",
  },
};

export const CANDIDATE_ORDER: CandidateId[] = ["selin", "murat", "tarik_elif", "hakan", "zeynep"];

/** Final sahnesi: CAM-B2'deki 47 siluet. */
export const B2_SILHOUETTE_COUNT = 47;
export const B2_SILHOUETTE_TEMP_C = 21.0;
