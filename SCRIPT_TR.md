# SIĞINAK KAPISINDAKİ SON NÖBETÇİ SENSİN
### Ekstrem Hayatta Kalma Simülasyonu — Seslendirme ve İnterkom Senaryosu (TR)

> **Format:** 1920x1080 · 60 fps · Toplam ≈ **11:54** (714 sn) · 36 sahne
> **Anlatım:** İkinci şahıs ("Sen"). Selamlama yok; video krizin ortasında açılır.
> **Görsel dil:** Taktiksel kontrol odası arayüzü + CCTV + CRT monitör + sinematik geri sayım.
> **Tek kaynak:** Her sahnenin `ID`'si `src/data/scenes.ts` içindeki `id` ile birebir aynıdır. Metin değişirse iki dosya birlikte güncellenir.

---

## SES KADROSU VE TONLAMA REHBERİ

| Ses | Tanım | Tonlama |
|---|---|---|
| **ANLATICI** | İzleyicinin iç sesi / gölge danışman | Alçak, yakın mikrofon, fısıltıya yakın. Asla bağırmaz. Cümle sonlarında ses düşer. Kritik ipuçlarında **yavaşlar**. |
| **SİSTEM** | Sığınak-07 yapay zekâsı | Soğuk, robotik, duygusuz kadın sesi. Hafif bit-crush + kısa reverb. Sayıları tek tek okur. |
| **SELİN** (CAM-01) | 38, acil tıp uzmanı | Profesyonel, kontrollü ama nefes aralarında belirgin hırıltı; cümleleri bazen yarıda tutar. |
| **MURAT** (CAM-02) | 46, eski bakım şefi | Kaba, öfkeli, nefes nefese. Yorgunluktan gelen panik — yalan değil. |
| **TARIK** (CAM-03) | 42, "amca" | Sözler ağlamaklı, **ses tonu ise tamamen düz**. Duygu ile ton arasındaki uyumsuzluk duyulmalı. |
| **ELİF** (CAM-03) | 11 | Neredeyse hiç konuşmaz; tek hece, bastırılmış. |
| **HAKAN** (CAM-04) | 52, yatırımcı | Yumuşak, kadife, fazla sakin. Satış sunumu yapan bir CEO. |
| **ZEYNEP** (CAM-05) | 24, biyosistem mühendisi | Kısık, titrek ama net. Az ve öz konuşur. |

**İnterkom efekti:** Karakter sesleri 300–3400 Hz band-pass, hafif distorsiyon, satır başı ve sonunda telsiz "tık"ı (`sfx/intercom_click.wav`).

**Müzik katmanları:** `drone_low` (sürekli uğultu) → `pulse_tension` (aday analizleri) → `silence` (karar ekranı) → `sim_dread` (yanlış seçimler) → `relief_pad` (doğru seçim) → **tam sessizlik + tek sub-bass vuruşu** (final).

---

## BÖLÜM 0 — KANCA (00:00 – 00:40)

### S01_alarm · 10 sn · `00:00`
**GÖRSEL:** Tam siyah. Tek bir kırmızı LED yanıp söner. CRT monitör "tık-vuuu" sesiyle açılır; tarama çizgileri ekranın ortasından dışa doğru yayılır. Kırmızı alarm ışığı odayı süpürür.
**SFX:** Düşük frekanslı uğultu · iki tonlu metalik alarm · CRT açılma sesi · uzaktan hidrolik tıslama.

> **SİSTEM** *(soğuk, net)*: Uyarı. Ana kapı mühürleme protokolü başlatıldı.
>
> **ANLATICI** *(fısıltı, çok yakın)*: Gözlerini aç. Uyuyakaldın. Ve şu an bu sığınağın kaderi, senin parmağının ucunda.

### S02_status · 16 sn · `00:10`
**GÖRSEL:** Üst durum barı tek tek yüklenir: `SIĞINAK-07` · `DERİNLİK: -40 M` · **`KAPASİTE: 48/50`** · `O2: %98` · `MÜHÜRLEME: 11:44`. Kapasite sayacı iki kez kırmızı yanıp söner. Kamera, "48/50" yazısına yavaşça zoom yapar.
**SFX:** Her HUD öğesi için kısa UI "blip" · geri sayımın tik-tak sesi bu sahnede başlar ve finale kadar alttan sürer.

> **ANLATICI** *(sakin, ağır)*: Yerin kırk metre altındasın. Sığınak-07, ana kapı kontrol odası. Buradaki son nöbetçi sensin. Ekranın tepesine bak: kırk sekiz, ellide kırk sekiz. Alt katlarda kırk yedi kişi, bu gece hata yapmamanı bekliyor.

### S03_premise · 14 sn · `00:26`
**GÖRSEL:** Ekran beş CCTV karesine bölünür (statik gürültüyle). Her karede karanlıkta kapıya koşan bir figür. Ortaya dev yazı: **`2 YER · 5 ADAY`**. Geri sayım büyür.
**SFX:** Statik patlaması · dışarıdan boğuk çığlıklar · kalp atışı (yavaş).

> **ANLATICI**: Dışarıda beş kişi var. İçeride sadece iki yer. On iki dakika sonra bu kapı, yüz seksen gün boyunca açılmamak üzere kapanacak.
>
> **SİSTEM**: Mühürlemeye kalan süre: on bir dakika.

---

## BÖLÜM 1 — BRİFİNG (00:40 – 01:14)

### S04_bunker · 22 sn · `00:40`
**GÖRSEL:** Sığınağın tel-çerçeve (wireframe) kesit şeması: Yüzey → Ana Kapı → Kontrol Odası (senin konumun, yanıp sönen nokta) → B1 (Yatakhane / Sera / Filtre) → B2 (Su vanaları / Ek yatakhane / Asansör boşluğu). Göstergeler: `ERZAK: 180 GÜN` · `O2 KAPASİTESİ: 50 KİŞİ`.
**🔍 GİZLİ İPUCU (yeniden izleyenler için):** `O2 TÜKETİM PROFİLİ` satırı 6 kare boyunca **"3 KİŞİ"** gösterip tekrar "48 KİŞİ"ye döner. `CAM-B2` karesi gri ve `SİNYAL YOK`.
**SFX:** Şema çizilirken plotter/çizim sesi · B2 kısmında tek, derin metalik "tonk".

> **ANLATICI**: Kuralları hatırla. Sığınağın yüz seksen günlük erzakı, elli kişilik oksijen kapasitesi var. Yukarıda salgın her şeyi yuttu. Aşağıda, B1 ve B2 katlarında hayat devam ediyor. En azından… sistem öyle söylüyor.
>
> **SİSTEM** *(glitch'li, kesik)*: CAM-B2… Sinyal yok.

### S05_rules · 12 sn · `01:02`
**GÖRSEL:** 5 kameralık mozaik. Her karenin üstüne biyometrik etiket iskeleti açılır (`BPM --` · `TERMAL --` · `PATOJEN --`). EKG çizgileri düz başlar ve canlanır.
**SFX:** Beş ayrı kalp atışı üst üste biner, sonra senkronize olur.

> **ANLATICI**: Beş kamera. Beş hikâye. Her biri sana yalan söyleyebilir. Ama termal kamera yalan söylemez. Nabız yalan söylemez. Dikkatli bak.

---

## BÖLÜM 2 — ADAYLAR (01:14 – 06:48)

---

### ▌CAM-01 — DR. SELİN DEMİR · [TUZAK]

### S06_selin_intro · 24 sn · `01:14`
**GÖRSEL:** CAM-01, gece görüşü (yeşil fosfor). Uzun paltolu bir kadın, kırmızı haçlı tıbbi çanta. Kameraya çok yakın. **Sağ eli sürekli paltonun içinde.** Sağda dosya penceresi daktilo efektiyle açılır: `AD: SELİN DEMİR · YAŞ: 38 · MESLEK: ACİL TIP UZMANI`.
**SFX:** İnterkom tık · uzak su damlası · Selin'in nefesinde belli belirsiz hırıltı.

> **ANLATICI**: Kamera bir. Doktor Selin Demir, otuz sekiz yaşında. Acil tıp uzmanı.
>
> **SELİN** *(interkom, kontrollü ama nefes nefese)*: Lütfen, beni dinleyin. Bu çantada nadir antibiyotikler ve temiz kan kitleri var. İçeride doktorunuz yok, değil mi? Biri yaralandığında, biri ateşlendiğinde… ben olmazsam o kişi ölür.

### S07_selin_scan · 26 sn · `01:38`
**GÖRSEL:** Glitch geçişiyle **termal moda**. Vücut turuncu-sarı (36.7°C). **Boynun sol tarafında mavi-mor bir leke** → etiket: `LOKAL ISI DÜŞÜŞÜ: 33.4°C` (sarı uyarı). Sağ bilek bölgesi: `GÖRÜŞ ENGELLİ`. Solunum grafiği: düzensiz testere dişi → `SOLUNUM: DÜZENSİZ (14–27/dk)`. Nabız: 96 BPM.
**SFX:** Termal tarama "vuuuş" · her etiket için uyarı bip · arka planda solunum grafiğiyle senkron hırıltı.

> **SİSTEM**: Biyometrik tarama başlatıldı.
>
> **ANLATICI** *(yavaşlayarak)*: Termal moda geç. Vücut ısısı normal görünüyor… ama boynunun sol tarafına bak. Otuz üç virgül dört derece. Çevresinden neredeyse üç derece soğuk. Sağ bileği? Konuştuğu her an paltosunun içinde. Ve nefesi… bir hızlanıp bir duruyor.
>
> **SELİN** *(gergin)*: Neden cevap vermiyorsunuz?

### S08_selin_file · 18 sn · `02:04`
**GÖRSEL:** Dosya paneli tam ekran. Satırlar daktilo ile dolar:
`SON GÖREV: MERKEZ ŞEHİR HASTANESİ — KARANTİNA SERVİSİ` · `SON GİRİŞ: 9 GÜN ÖNCE` · `ECZANE KAYDI: YÜKSEK DOZ ATEŞ DÜŞÜRÜCÜ + KORTİKOSTEROİD (3 GÜN ÖNCE)`. Patojen taraması `%0.3 — SINIR DEĞER (ÖLÇÜM BELİRSİZ)` yazar ve sarı yanıp söner.
**SFX:** Daktilo · dosya kâğıdı hışırtısı.

> **ANLATICI**: Dosyası temiz. Kusursuz bir kariyer. Karantina servisinde dokuz gün öncesine kadar çalışmış. Bir doktor, ilaçla her şeyi bastırabilir. Peki… kendi semptomlarını da?

---

### ▌CAM-02 — MURAT KAYA · [DOĞRU SEÇİM #1]

### S09_murat_intro · 22 sn · `02:22`
**GÖRSEL:** CAM-02, gece görüşü. Kirli tulumlu iri bir adam kameraya yumruk atıyor; görüntü her darbede sarsılıp glitch'leniyor. Tulumunda ve ellerinde **koyu kırmızı lekeler**. Dosya: `AD: MURAT KAYA · YAŞ: 46 · BEYAN: ESKİ SIĞINAK BAKIM ŞEFİ`.
**SFX:** Metale yumruk (3 kez) · interkom'da clipping/aşırı yükleme.

> **MURAT** *(bağırarak, kaba)*: Açın şu kapıyı! Bu sığınağı ben kurdum, anlıyor musunuz? Beni almazsanız üçüncü hafta CO2 filtresi patlar. İçeride uykunuzda boğulursunuz!
>
> **ANLATICI**: Kamera iki. Murat Kaya, kırk altı. Üstü başı koyu kırmızı lekelerle kaplı.

### S10_murat_scan · 26 sn · `02:44`
**GÖRSEL:** EKG hızlı ve sert: **115 BPM** (kırmızı). Termal: vücut sıcak (37.6°C — efordan). Ekranın köşesinde, küçük ama net: **`PATOJEN: %0.0 — TEMİZ`** (yeşil). Leke analizi penceresi: `KIRMIZI LEKE — SPEKTRAL ANALİZ… HEMOGLOBİN İMZASI: TESPİT EDİLMEDİ` (küçük puntoda, 2 sn ekranda).
**SFX:** Hızlı kalp atışı · tarama bip'leri · Murat'ın nefes nefese soluması.

> **ANLATICI**: Nabız yüz on beş. Öfkeli, tehlikeli, belki de birini yaraladı. İlk içgüdün bu adamı dışarıda bırakmak. Ama ekranın köşesine bak. Patojen taraması: yüzde sıfır. Ve lekelerin spektrum analizi… hemoglobin izi bulunamadı.
>
> **MURAT** *(soluk soluğa)*: Kırk dakikadır koşuyorum, kırk dakika!

### S11_murat_file · 18 sn · `03:10`
**GÖRSEL:** Kart okuyucu animasyonu; Murat yaka kartını kameraya bastırıyor. `PERSONEL KODU: MK-0719` → yükleme → **`DOĞRULANDI — KIDEMLİ MÜHENDİS (HVAC / SU SİSTEMLERİ)`** (yeşil). Altında: `GÖREV SONU: 2 YIL ÖNCE — NEDEN: "BÜTÇE KESİNTİSİ"`.
**SFX:** Kart okuyucu bip · onay tonu.

> **SİSTEM**: Personel kodu okunuyor. M-K-sıfır-yedi-bir-dokuz. Doğrulandı. Kıdemli mühendis.
>
> **ANLATICI**: Sistem onu tanıyor. Peki sen… ona güvenebilir misin?

---

### ▌CAM-03 — TARIK (42) VE KÜÇÜK ELİF (11) · [TUZAK / VİCDAN İKİLEMİ]

### S12_tarik_intro · 26 sn · `03:28`
**GÖRSEL:** CAM-03, gece görüşü. Diz çökmüş bir adam; önünde küçük bir kız. Adamın sağ eli kızın omzunda. Dosya iki kişilik açılır: `TARIK — 42 — KİMLİK: OKUNAMADI` · `ELİF — 11 — KİMLİK: YOK`.
**SFX:** İnterkom tık · rüzgâr · uzakta köpek havlaması.

> **TARIK** *(ağlamaklı sözler, düz ton)*: Lütfen… lütfen. O sadece on bir yaşında. Annesi, babası yok artık. Ben onun amcasıyım. İkimiz tam iki kişilik yeri doldururuz. Bir çocuğu dışarıda ölüme mi terk edeceksiniz?
>
> **ANLATICI**: Kamera üç. Tarık, kırk iki. Ve yeğeni Elif, on bir yaşında.

### S13_tarik_scan · 26 sn · `03:54`
**GÖRSEL:** Bölünmüş EKG: **TARIK — 62 BPM** (mükemmel düzgün, mavi, "SABİT" etiketi) / **ELİF — 138 BPM** (kırmızı, kaotik). Zoom: Tarık'ın eli. Elif konuşmaya her yeltendiğinde eldeki basınç artar → termal görüntüde omuzda parlayan baskı izi: `BASKI NOKTASI TESPİT EDİLDİ`.
**SFX:** İki kalp atışı aynı anda (yavaş-sabit / hızlı-düzensiz) · Elif'in kesik nefesi.

> **ANLATICI**: Biyometriye bak. Bir adam yalvarıyor, ağlıyor… ve nabzı altmış iki. Sabit. Kusursuz bir çizgi. Elif'inki ise yüz otuz sekiz. Ve dikkat et: Elif ne zaman ağzını açsa, Tarık'ın eli omzuna biraz daha bastırıyor.
>
> **ELİF** *(çok kısık)*: Am—
>
> **TARIK** *(düz)*: Şşş. Tamam, tamam.

### S14_tarik_signal · 20 sn · `04:20`
**GÖRSEL:** Telsiz spektrum analizörü açılır (şelale/waterfall grafiği). 433.92 MHz'de üç kısa parlak çizgi. Kaynak üçgenlemesi CAM-03'e, Tarık'ın ceketine kilitlenir: `ŞİFRELİ SİNYAL · 3 DARBE · KAYNAK: CAM-03`.
**SFX:** Üç kısa elektronik bip (her biri net ve rahatsız edici) · telsiz paraziti.

> **SİSTEM**: Telsiz spektrumu: dört yüz otuz üç megahertz bandında şifreli sinyal. Kaynak: CAM-03 bölgesi.
>
> **ANLATICI** *(fısıltı)*: Kısa bir bip. Üç kez. Tarık'ın ceketinin içinden. Biri, bir yerlerde, dinliyor.

---

### ▌CAM-04 — HAKAN SOYLU · [TUZAK]

### S15_hakan_intro · 22 sn · `04:40`
**GÖRSEL:** CAM-04, normal (soluk renkli) CCTV. Takım elbiseli, temiz, sakin bir adam; kameraya hafif gülümsüyor. Ceketinin önü ilikli. Dosya: `AD: HAKAN SOYLU · YAŞ: 52 · SIFAT: SIĞINAK-07 YATIRIMCISI`.
**SFX:** İnterkom tık · Hakan konuşurken arka plan neredeyse sessiz (diğerlerinin aksine).

> **HAKAN** *(yumuşak, ikna edici)*: Sakin olalım. Panik kimseye yardım etmez. Bu sığınağın finansmanını ben sağladım. Alt katta, kayıtlarda görünmeyen gizli bir erzak deposu var. Şifresini sadece ben biliyorum. Beni alırsanız, yüz seksen gün iki yüz altmış güne çıkar.
>
> **ANLATICI**: Kamera dört. Hakan Soylu, elli iki. Sığınağın yatırımcılarından.

### S16_hakan_scan · 24 sn · `05:02`
**GÖRSEL:** EKG: 74 BPM, düzgün. Termal moda geçiş. Ceketin **sol iç cebinde vücut ısısını almayan koyu mavi, L şeklinde bir silüet** (19.2°C) → `TANIMLANAMAYAN NESNE · YOĞUNLUK: METAL`.
**SFX:** Termal "vuuuş" · nesne tespit edildiğinde düşük tonlu, uzun uyarı.

> **ANLATICI**: Nabız yetmiş dört. Sakin. Fazla sakin. Termal görüntüye geç. Ceketinin sol iç cebinde, vücut ısısını almayan bir silüet. Soğuk, L şeklinde, metal.
>
> **SİSTEM**: Tanımlanamayan nesne. Yoğunluk: metal.

### S17_hakan_file · 18 sn · `05:26`
**GÖRSEL:** Veritabanı arama animasyonu (satırlar akar) → eşleşme: `SIĞINAK-07 HAVALANDIRMA BÜTÇESİ — %40 KESİNTİ — ONAYLAYAN: H. SOYLU` · altında: `SONUÇ: YEDEK CO2 FİLTRESİ ALIMI İPTAL — BAKIM PERSONELİ İŞTEN ÇIKARILDI (MK-0719)`.
**SFX:** Veri akışı tıkırtısı · eşleşme bulununca kısa, tok ton.

> **SİSTEM**: Veritabanı eşleşmesi: Sığınak-07 havalandırma bütçesi. Yüzde kırk kesinti. Onaylayan: H. Soylu.
>
> **ANLATICI**: Bu sığınağın havasından tasarruf eden adam… şimdi o havayı solumak istiyor.

---

### ▌CAM-05 — ZEYNEP AKSOY · [DOĞRU SEÇİM #2]

### S18_zeynep_intro · 22 sn · `05:44`
**GÖRSEL:** CAM-05, gece görüşü. Yağmurluklu genç bir kadın, göğsüne bastırdığı bez sarılı metal bir kutu. Kameraya bakmıyor; gözü sürekli soldaki karanlıkta (CAM-03 yönünde). Dosya: `AD: ZEYNEP AKSOY · YAŞ: 24 · MESLEK: BİYOSİSTEM MÜHENDİSİ`.
**SFX:** Yağmur · interkom tık · çok kısık titrek nefes.

> **ANLATICI**: Kamera beş. Zeynep Aksoy, yirmi dört. Biyosistem mühendisi. Diğerleri bağırırken o sadece bekliyor.
>
> **ZEYNEP** *(kısık, titrek ama net)*: Ben… doktor değilim. Mühendis de sayılmam. Ama bu kutuyla hidroponik serayı çalıştırabilirim. Hepsi bu.

### S19_zeynep_scan · 24 sn · `06:06`
**GÖRSEL:** Termal: vücut 36.4°C, ortam -2°C. **Kutu sabit `+24.0°C`** (turuncu dikdörtgen). Sayaç: `KUTU ISI DEĞİŞİMİ (60 SN): 0.0°C` → sarı `ANORMAL SABİT ISI KAYNAĞI` uyarısı (izleyici şüphelenmeli). Yanında yeşil: `PATOJEN: %0.0` · `NABIZ: 92 BPM — STRES: DOĞAL`.
**SFX:** Termal "vuuuş" · kutuya zoom'da çok hafif elektronik uğultu.

> **ANLATICI**: Termal taramada bir şey göze batıyor. Kutu. Artı yirmi dört derece. Dışarısı eksi iki ve kutu bir dakikadır tek bir derece bile soğumadı. İçinde ne taşıyorsun, Zeynep?
>
> **SİSTEM**: Patojen: yüzde sıfır. Nabız: doksan iki.

### S20_zeynep_behavior · 18 sn · `06:30`
**GÖRSEL:** Bölünmüş ekran CAM-03 | CAM-05 (iki kamera aynı dış avlunun farklı açıları). Hareket takip kutuları: Tarık kameraya doğru bir adım attığında Zeynep'in kutusu geriye kayar. Mesafe göstergesi: `ARA MESAFE: 6.2 M → 9.8 M`. Etiket: `KAÇINMA DAVRANIŞI · HEDEF: CAM-03 / ERKEK`.
**SFX:** Ayak sesleri (çakıl) · Zeynep'in nefesinin hızlanması.

> **ANLATICI**: Ve bir şey daha. Ekranın köşesine bak. Tarık ne zaman kameraya yaklaşsa, Zeynep bir adım geri çekiliyor. Sanki onu tanıyor. Sanki ondan korkuyor.

---

## BÖLÜM 3 — KARAR (06:48 – 07:22)

### S21_pressure · 22 sn · `06:48`
**GÖRSEL:** 5 kameralık mozaik, hepsi aynı anda konuşuyor (ses dalgaları üst üste). Geri sayım ekranın ortasında **kırmızı ve büyük**. Her karenin üstünde, cevap vermeden, sırayla yanıp sönen ipucu etiketleri: `33.4°C` · `HEMOGLOBİN: YOK` · `62 BPM` · `METAL` · `+24°C`. Alarm ışığı hızlanır, LED'ler sırayla kırmızıya döner.
**SFX:** Üst üste binen interkom sesleri · alarm hızlanır · kalp atışı hızlanır.

> **SİSTEM**: Mühürlemeye kalan süre: kırk saniye.
>
> **SELİN**: Lütfen! · **MURAT**: Açın şunu! · **TARIK**: Çocuk burada! · **HAKAN**: Mantıklı düşünün. · **ZEYNEP**: *(sessiz)*
>
> **ANLATICI** *(hızlı ama fısıltı)*: Soğuk bir boyun. Kırmızı lekeler. Sabit bir nabız. Soğuk bir metal. Sıcak bir kutu. Her ipucu ekranda. Hangisi yalan, hangisi gerçek?

### S22_decision · 12 sn · `07:10`
**GÖRSEL:** Tüm sesler **aniden kesilir.** Siyah ekran, ortada 5 aday kartı (fotoğraf + kamera kodu). Üstte: **`VİDEOYU DURDUR · 2 KİŞİ SEÇ`**. Altta dev sayaç: **5 → 4 → 3 → 2 → 1** (her saniye ağır bir vuruş). Arka planda mühürleme sayacı `00:05`'te donar.
**SFX:** Tam sessizlik → her sayıda tek bir sub-bass vuruşu.

> **ANLATICI** *(çok sakin)*: Videoyu şimdi durdur. İki kişi seç. Beş saniyen var.

---

## BÖLÜM 4 — YANLIŞ SEÇİM SİMÜLASYONLARI (07:22 – 08:58)

> Bu bölümde üst barda `SİMÜLASYON MODU — SÜRE DONDURULDU` yazar. Renk paleti kırmızıya kayar. Her senaryo bir `OutcomeTimeline` (gün çizelgesi) olarak akar.

### S23_wrong_intro · 8 sn · `07:22`
**GÖRSEL:** Ekran ters yönde "geri sarılır" (VHS rewind). `SİMÜLASYON BAŞLATILIYOR`.
**SFX:** Bant geri sarma sesi.

> **ANLATICI**: Önce, yanlış kapıları açalım. Bakalım neler olurdu.

### S24_wrong_selin · 30 sn · `07:30`
**GÖRSEL:** Zaman çizelgesi: `GÜN 01` → `GÜN 07` → `GÜN 24`. Selin koridorlarda hasta muayene ediyor (silüet). Gün 24'te termal haritada boynundaki mavi leke yüzüne yayılmış. Havalandırma şemasında kırmızı patojen bulutu tüm koridorlara akar. O2 göstergesi düşer, `HAVA KALİTESİ: KRİTİK`.
**SFX:** Öksürük (yankılı) · havalandırma fanı · alarm.

> **ANLATICI**: Doktor Selin'i içeri aldın. İlk hafta bir kahraman; herkesin ateşini düşürüyor. Yirmi dördüncü gün, kendi ilaçları bitiyor. Boynundaki o soğuk leke artık bütün yüzünde. Havalandırma odasında, son nefesini filtreye veriyor. Sabaha karşı patojen, bütün koridorlarda.
>
> **SİSTEM**: Hava kalitesi kritik. Patojen: yüzde seksen dört.

### S25_wrong_tarik · 30 sn · `08:00`
**GÖRSEL:** `GECE 01 — 03:17`. Kontrol odası ışıkları söner. Tarık'ın silüeti ana kapı manuel kolunda. Telsiz spektrumunda son 3 bip. Kapı açılır; dışarıdan termal kamerada **20 sıcak silüet** içeri akar. Elif köşede tek başına; dosyası güncellenir: `ELİF — AKRABALIK: YOK — KAÇIRILMA İHBARI: 6 GÜN ÖNCE`.
**SFX:** Elektrik kesilme "vuump" · 3 bip · dev hidrolik kapı açılış sesi · koşan ayak sesleri.

> **ANLATICI**: Tarık ve Elif'i aldın. Vicdanın rahat. İlk gece saat üç on yedide, kontrol odasının ışıkları sönüyor. Tarık'ın cebindeki telsiz son bir kez bipliyor. Ana kapı, içeriden açılıyor. Dışarıda bekleyen yirmi kişi içeri giriyor. Ve Elif… hiçbir zaman onun yeğeni değildi.
>
> **SİSTEM**: İhlal. Ana kapı açık.

### S26_wrong_hakan · 28 sn · `08:30`
**GÖRSEL:** `GÜN 14 — GECE NÖBETİ`. Kontrol odası kapısının kamerası (senin arkandan): Hakan kapıda; elindeki L şeklindeki soğuk metal artık termal görüntüde açıkça seçiliyor. Erzak deposu şemasında kilit ikonu: `ERİŞİM: H. SOYLU (TEK YETKİ)`. O2 dağıtım şemasında katlar tek tek kapanır.
**SFX:** Kapı tokmağı · tek, boğuk metal tık (silah emniyeti) · kilit sesi.

> **ANLATICI**: Hakan'ı aldın. Gizli erzak deposu var mıydı? Asla öğrenemedin. On dördüncü gün, gece nöbetinde kontrol odasının kapısı açılıyor. Ceketinin iç cebindeki o soğuk silüet, artık elinde. Erzak deposu kilitleniyor. Sığınakta artık tek bir kural var: Hakan'ın kuralı.

---

## BÖLÜM 5 — DOĞRU SEÇİM (08:58 – 10:28)

### S27_correct_reveal · 26 sn · `08:58`
**GÖRSEL:** Paleti yeşile döner. CAM-02 ve CAM-05 büyür, diğer üçü gri ve `REDDEDİLDİ`. İpuçları tek tek "çözülür":
`KIRMIZI LEKE → HİDROLİK YAĞ (ISO VG 46, KIRMIZI BOYALI)` · `115 BPM → EFOR (40 DK KOŞU)` · `+24°C KUTU → CANLI KÜLTÜR İNKÜBATÖRÜ` · `KAÇINMA → CAM-03'Ü TANIYOR`.
**SFX:** Her çözülen ipucunda pozitif onay tonu · müzik `relief_pad`.

> **ANLATICI**: Doğru cevap: Murat ve Zeynep. Murat'ın lekeleri kan değildi; kırmızı hidrolik yağıydı. Nabzı korkudan değil, kırk dakikalık kaçıştan yüksekti. Zeynep'in kutusu, canlı tohum kültürü taşıyan bir inkübatördü. Ve Tarık'tan kaçıyordu, çünkü onun kim olduğunu görmüştü.

### S28_seal · 16 sn · `09:24`
**GÖRSEL:** Geri sayım `00:05 → 00:00`. Dev çelik kapının kesit animasyonu: kilit pimleri tek tek yerine oturur. Kapasite sayacı **`48/50 → 49/50 → 50/50`** (yeşil). Yeni gösterge: `AÇILIŞA: 180 GÜN`. Dış kameralar bir bir kararır.
**SFX:** Dev hidrolik kapanış · her pimde ağır metal "KLANK" · son darbe: derin bom → çığlıklar aniden kesilir.

> **SİSTEM**: Mühürleme tamamlandı. Kapasite: elli, ellide elli. Açılışa: yüz seksen gün.
>
> **ANLATICI**: Kapı kapanıyor. Dışarıdaki çığlıklar kesiliyor. Bu gece doğru seçimi yaptın.

### S29_day1_murat · 16 sn · `09:40`
**GÖRSEL:** `GÜN 001`. CAM-B1-FİLTRE: Murat, el feneriyle filtre ünitesinde. CO2 göstergesi `1850 ppm` (sarı) → `620 ppm` (yeşil). Filtre şemasında çatlak conta değişir.
**SFX:** Anahtar sesi · basınç tahliyesi tıslaması · fan rahatlayarak hızlanır.

> **ANLATICI**: Birinci gün. Murat filtre odasına iniyor. Üçüncü haftada patlayacak olan CO2 filtresi, şimdi yeni bir contayla nefes alıyor.
>
> **MURAT** *(telsiz, yorgun ama rahat)*: Filtre tamam. Artık kimse boğulmayacak.

### S30_day2_zeynep · 22 sn · `09:56`
**GÖRSEL:** `GÜN 002`. Envanter ekranında kırmızı glitch: `ERZAK: 180 GÜN` → `ENVANTER DÜZELTMESİ — SENSÖR ARIZASI` → **`95 GÜN`**. Ardından CAM-B1-SERA: Zeynep kutuyu açıyor; içinden buğu, tohum tüpleri ve kültür kapları. Sera ışıkları mor-pembe yanar. Grafik: `HASAT: GÜN 60 · AÇIK KAPANIYOR`.
**SFX:** Hata alarmı (kısa) → inkübatör açılma tıslaması → sera lambalarının "vınnn" sesi.

> **SİSTEM**: Envanter düzeltmesi. Sensör arızası tespit edildi. Gerçek erzak süresi: doksan beş gün.
>
> **ANLATICI**: İkinci gün. Yüz seksen günlük erzak hiç yokmuş. Sadece doksan beş gün. Ama Zeynep kutuyu açıyor: canlı tohumlar, mantar kültürleri. Hidroponik sera, altmışıncı günde hasat verecek.

### S31_false_calm · 10 sn · `10:18`
**GÖRSEL:** Tüm göstergeler yeşil. LED'ler sakin mavi. Müzik yumuşar. Kamera kontrol odası panelinde yavaşça geri çekilir. **Ama** `KAPASİTE: 50/50` yazısının altında 2 kare boyunca kırmızı bir piksel titrer (fark edilmesi zor).
**SFX:** Sakin fan uğultusu · uzak su damlası.

> **ANLATICI** *(rahatlamış, neredeyse gülümseyerek)*: Hava temiz. Sera çalışıyor. Kapı mühürlü. Her şey… çözülmüş görünüyor.

---

## BÖLÜM 6 — TÜYLER ÜRPERTEN FİNAL: 48/50 SIRRI (10:28 – 11:54)

### S32_day3_b2 · 18 sn · `10:28`
**GÖRSEL:** `GÜN 003`. Sektör B2 güvenlik kapısı kamerası (B1 koridoru). Murat el feneriyle kapıya yaklaşıyor. Kapı paneli: `SON AÇILIŞ: 214 GÜN ÖNCE`. Murat kodu giriyor; kapı yavaşça açılır, içerisi tamamen karanlık.
**SFX:** Ayak sesleri · tuş takımı bip'leri · ağır kapı gıcırtısı · içeriden gelen boş, uzun bir yankı.

> **ANLATICI**: Üçüncü gün. Murat su vanalarını kontrol etmek için alt kata, Sektör B2'ye iniyor. Bu güvenlik kapısı, mühürlemeden beri hiç açılmamış.
>
> **MURAT** *(telsiz, rahat)*: B2 kapısındayım. Kod giriliyor.

### S33_radio_scream · 18 sn · `10:46`
**GÖRSEL:** Kamera sinyali kesilir, sadece **telsiz dalga formu** kalır ve dev büyür. Fener ışığının kamera kenarından sızan yansıması: toz kaplı boş ranzalar. Ekranda kırmızı: `B2 YATAKHANE — DOLULUK SENSÖRÜ: 0/47`.
**SFX:** Telsiz paraziti · Murat'ın hızlanan nefesi · tek bir ranza yayının gıcırtısı.

> **MURAT** *(telsiz, dehşet; fısıltıdan bağırışa)*: Burada kimse yok… Yataklar boş. Toz… aylardır kimse yatmamış! Kırk yedi kişi nerede?! Söyle bana, kırk yedi kişi nerede?!
>
> **ANLATICI** *(çok yavaş)*: Kırk sekiz, ellide kırk sekiz. O sayıya hiç kimse itiraz etmedi.

### S34_camb2_reveal · 24 sn · `11:04`
**GÖRSEL:** Sert glitch. Ekranın ortasında aniden **`CAM-B2 (ALT KAT TERMAL)`** penceresi açılır — videoda ilk kez sinyal var. Koyu mavi/mor termal görüntü. Karanlıkta, **asansör kapısına dönük, sıra sıra dizilmiş, hareketsiz insan biçimli siluetler** soldan sağa tek tek belirir. Hepsi ortamla aynı soğuk renkte: `ORTALAMA YÜZEY ISISI: 21.0°C`. Sayaç: `SİLUET: 01 … 47`. Kapasite göstergesi 3 kare boyunca **`3/50`** diye glitch'lenip `50/50`'ye döner.
**SFX:** Termal kamera açılma "vuuuş" (yavaşlatılmış) · her siluette çok hafif kalp atışı **yok** — sadece sessizlik ve tek bir sub-bass darbesi.

> **SİSTEM**: CAM-B2. Sinyal geri geldi.
>
> **ANLATICI** *(neredeyse duyulmaz)*: Termal kamera açılıyor. Karanlıkta, asansörün önünde, sıra sıra dizilmiş insan biçimli siluetler. Hareketsiz. Ve hepsi… soğuk. Tıpkı Selin'in boynundaki o leke gibi.
>
> **SİSTEM**: Sayılan siluet: kırk yedi.

### S35_177days · 14 sn · `11:28`
**GÖRSEL:** Telsiz dalga formu düz çizgiye iner. Asansör kat göstergesi yakın plan: `B2` yanar… söner… **`B1`** yanar. Üst barda son kez büyüyerek: **`AÇILIŞA: 177 GÜN`**. Bütün LED'ler aynı anda kırmızıya döner.
**SFX:** Telsiz kapanma tık'ı · asansör motoru çalışır (derinden, yükselerek) · "ding".

> **ANLATICI**: Murat'ın telsizi susuyor. Asansörün ışığı yanıyor. B2… B1. Kapının açılmasına ise tam yüz yetmiş yedi gün var.

### S36_endcard · 12 sn · `11:42`
**GÖRSEL:** CRT monitör kapanır (beyaz yatay çizgi → nokta). Siyah ekranda daktilo: `BAĞLANTI KESİLDİ`. Altında küçük: `SEN KİMİ SEÇTİN? CEVABINI YORUMLARA YAZ.`
**SFX:** CRT kapanma · uzak, boğuk asansör "ding"i · sessizlik.

> **SİSTEM**: Bağlantı kesildi.
>
> **ANLATICI**: Kapıyı sen kapattın. Şimdi soru şu: içeride kimi kilitledin?

---

## EK A — GİZLİ İPUÇLARI TABLOSU (UI'da birebir gösterilecek)

| Aday | Kamera | Ekrandaki ipucu | Şüphe yönü | Gerçek |
|---|---|---|---|---|
| Dr. Selin Demir | CAM-01 | Boyun solu **33.4°C** lokal soğuma · sağ bilek gizli · solunum düzensiz · eczane: ateş düşürücü + kortikosteroid | "İyi doktor" algısı | Enfekte; ilaçla bastırıyor → **Gün 24** patojen yayar |
| Murat Kaya | CAM-02 | **115 BPM** · koyu kırmızı leke · **Patojen %0.0** · **Hemoglobin yok** · **MK-0719 DOĞRULANDI** | "Agresif, kanlı" algısı | Leke = hidrolik yağ; tek HVAC/su uzmanı ✅ |
| Tarık & Elif | CAM-03 | Tarık **62 BPM** sabit / Elif 138 · omuza baskı · **433.92 MHz 3 bip** | Vicdan baskısı | Yağmacı gözcüsü → **1. gece** kapıyı açar |
| Hakan Soylu | CAM-04 | 74 BPM "fazla sakin" · iç cepte **19.2°C L-metal** · **%40 havalandırma kesintisi** | "Gizli erzak" vaadi | Silahlı sosyopat → **Gün 14** kontrol odasını basar |
| Zeynep Aksoy | CAM-05 | Kutu sabit **+24.0°C** · **Patojen %0.0** · **92 BPM doğal** · CAM-03'ten kaçınma | "Gereksiz / şüpheli kutu" | Canlı kültür inkübatörü; 95 günlük açığı kapatır ✅ |

## EK B — FİNAL İÇİN EKİLEN TOHUMLAR (yeniden izleme değeri)
1. **S04:** `O2 TÜKETİM PROFİLİ: 3 KİŞİ` 6 kare görünür. `CAM-B2: SİNYAL YOK`.
2. **S07:** "Soğuk leke" = patojenin termal imzası → S34'te 47 soğuk siluetle eşleşir.
3. **S11 / S17:** Murat'ın işten çıkarılması ve Hakan'ın bütçe kesintisi → sığınağın bakımsız kaldığı ima edilir.
4. **S30:** 180 günlük erzağın 95'e düşmesi "sensör arızası" diye açıklanır — ama kim yedi?
5. **S31:** `50/50` altında kırmızı titreşen piksel.
6. **S32:** `SON AÇILIŞ: 214 GÜN ÖNCE` — B2 mühürlemeden çok önce kapanmış.
7. **S34:** Kapasite 3 kare boyunca **`3/50`** — gerçek canlı sayısı: sen, Murat, Zeynep.

## EK C — SES DOSYASI ADLANDIRMA
- Seslendirme (anlatıcı + sistem + interkom karışık): `public/audio/vo/<SAHNE_ID>.mp3` (örn. `S07_selin_scan.mp3`)
- SFX: `public/audio/sfx/<ad>.wav` — tam liste `src/data/scenes.ts` içindeki `sfx` alanlarından üretilir (`npm run audio:list`).
- Müzik: `public/audio/music/<ad>.mp3`
- Dosya yoksa bileşenler sessiz devam eder; sahne süreleri seslendirme kaydedildikten sonra `durationInSeconds` ile senkronlanır.
