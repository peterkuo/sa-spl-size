# sa-spl-size 接手紀錄

## 專案定位與地區標記
- **產品名稱**：Saudi Post SPL Size & Rate（中文：沙烏地郵政 SPL 體積重運費 / 阿拉伯文：حاسبة وزن وشحن سبل）
- **Slug / Repo**：`sa-spl-size` / `peterkuo/sa-spl-size`（**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 directory-queue**）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`SA`**（`index.html` 已標註 `data-region="SA"`）。
- **語系政策**：Beta 期產品內文 UI 提供雙語 `[ar, en]`（其餘瀏覽器首選語系自動回退 `en`）；`#language` 依 `R127` 收折於「？」彈窗頂端；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並附沙烏地阿拉伯地區標示（轉正式版前依 `languages.md` 補齊 18 語系 UI 與 5 角色 Persona QA）。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首純文字低調顯示 `v001 · Beta by TaiOne`）。

## 核心功能與法規常數
- **體積重與計費引擎（`calc.js`）**：
  - 體積重公式 `L (cm) × W (cm) × H (cm) ÷ 5000`，以整數公克（`L×W×H / 5`）與整數哈拉拉（`1 SAR = 100 halalas`）計算，取 `max(實際重, 體積重)` 並無條件進位至計費公斤級距。
  - 支援 **Express**（到府，上限 `30 kg`）與 **Economy**（郵局網點，上限 `50 kg`）兩種服務及 **Inter-city / Within City** 路線級距，含預設收折的 Custom / Contract Rate 覆寫開關，以及 `L+W+H ≤ 300 cm`、單邊 `≤ 150 cm` 尺寸檢查。
  - **ZATCA 15% VAT 零尾差守恆**：`exclHalalas + vatHalalas === inclHalalas` 嚴格成立，並計算體積重相較實重的額外加價（`volExtraInclHalalas`）。
- **`LAW_META` 與跨年度黃條（`R130`）**：`calc.js` 導出 `LAW_META`（`region: 'SA'`, `taxYear: '2025-2026'`, `effectiveFrom: '2024-01-01'`, `reviewDue: '2027-01-01'`, `authority: 'Saudi Post (SPL) & ZATCA (15% VAT)'`），以 `Date.UTC()` 比對 `reviewDue`，過期時顯示低調黃色警示條並保持開放試算。
- **雙導流按鈕與列印**：`#moreApps` 僅放「？」彈窗底部（`#feedback` 旁）；`#share` 依 `R053` 放「？」彈窗頂端；結果區旁與「？」內皆具免責三要素；`@media print` 直出乾淨 A4 表單。

## 公開目錄 18 語系一句話自然簡介草稿（R040）
- `en`: Estimate Saudi Post (SPL) domestic parcel volumetric weight (L×W×H/5000), billing kg tier, and 15% ZATCA VAT offline in Saudi Arabia.
- `zh-TW`: 沙烏地阿拉伯專用離線試算：對照沙烏地郵政（SPL）國內包裹實重與體積重（長×寬×高÷5000）及 15% VAT 運費。
- `zh-CN`: 沙特阿拉伯专用离线试算：对照沙特邮政（SPL）国内包裹实重与体积重（长×宽×高÷5000）及 15% VAT 运费。
- `ja`: サウジアラビア国内向け：サウジ郵便（SPL）の小包実重量・容積重量（縦×横×高さ÷5000）と15% VAT送料をオフライン試算。
- `ko`: 사우디아라비아 전용 오프라인 계산기: 사우디 우체국(SPL) 국내 소포 실중량·부피무게(가로×세로×높이÷5000) 및 15% VAT 요금 추정.
- `es`: Calculadora sin conexión para Arabia Saudita: estima el peso volumétrico (L×A×H/5000), tramo facturable y 15% de IVA en envíos nacionales SPL.
- `pt`: Calculadora offline para a Arábia Saudita: compare peso real e cúbico (C×L×A/5000) e estime a tarifa doméstica SPL com 15% de IVA.
- `fr`: Calculateur hors ligne pour l'Arabie saoudite : comparez poids réel et volumétrique (L×l×H/5000) et estimez le tarif national SPL avec TVA 15 %.
- `de`: Offline-Rechner für Saudi-Arabien: Vergleicht Ist- und Volumengewicht (L×B×H/5000) inkl. 15 % MwSt. für SPL-Inlandspakete.
- `it`: Calcolatore offline per l'Arabia Saudita: confronta peso reale e volumetrico (L×P×H/5000) e stima la tariffa nazionale SPL con IVA 15%.
- `ru`: Офлайн-калькулятор для Саудовской Аравии: расчёт фактического и объёмного веса (Д×Ш×В/5000) и тарифа SPL с НДС 15%.
- `tr`: Suudi Arabistan için çevrimdışı hesaplayıcı: SPL yurt içi paketlerde gerçek ve hacimsel ağırlığı (U×G×Y/5000) ile %15 KDV tarifesini hesaplayın.
- `ar`: حاسبة محلية دون إنترنت للسعودية: احسب الوزن الفعلي والحجمي (الطول×العرض×الارتفاع÷5000) لطرود البريد السعودي سبل مع ضريبة 15%.
- `hi`: सऊदी अरब के लिए ऑफ़लाइन कैलकुलेटर: सऊदी पोस्ट (SPL) घरेलू पार्सल का वास्तविक बनाम वॉल्यूमेट्रिक वज़न (L×W×H/5000) और 15% VAT शुल्क जांचें।
- `bn`: সৌদি আরবের জন্য অফলাইন ক্যালকুলেটর: সৌদি পোস্ট (SPL) ডোমেস্টিক পার্সেলের আসল ও ভলিউমেট্রিক ওজন (L×W×H/5000) এবং ১৫% ভ্যাট খরচ হিসাব করুন।
- `id`: Kalkulator offline untuk Arab Saudi: bandingkan berat aktual vs volume (P×L×T/5000) serta estimasi tarif domestik SPL plus PPN 15%.
- `vi`: Công cụ tính ngoại tuyến cho Ả Rập Xê Út: so sánh trọng lượng thực và thể tích (D×R×C/5000) cùng cước nội địa SPL gồm 15% VAT.
- `th`: เครื่องคิดเลขออฟไลน์สำหรับซาอุดีอาระเบีย: เทียบน้ำหนักจริงกับน้ำหนักปริมาตร (ก×ย×ส/5000) และประเมินค่าส่งในประเทศ SPL รวม VAT 15%

## 硬防線與評審團 2.1 驗收結果
- `node tools/icons.mjs`：PASS（產出定制等距包裹線框圖示 180/192/512 PNG）
- `node tools/prepare-preview.mjs`：PASS（`Preview v001`，建置 `offline.html`）
- `node --test tools/verify.mjs`：20/20 PASS（涵蓋 `LAW_META`、`Date.UTC()` `reviewDue` 邊界、體積重進位、15% VAT 整分零尾差、`[ar, en]` 與 `R127`/`R110` 結構、18 語 `directory-names.json`、SW 與離線白名單）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs C:\projects\webApp\sa-spl-size --strict`：PASS（0 error(s), 0 warn(s)）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs sa-spl-size --no-slot`：PASS（8/8 gates）
- 雙端／雙語實機截圖實測（`1280×800` / `390×844`，`en` / `ar` RTL）：`shRatio` 1.00–1.15、頂列 44px、按鈕全 ≥ 44px、零水平溢位。
- **獨立唯讀評審團 2.1 最終分數**：**93 / 100（第 2 輪複驗放行，0 P0 / 0 P1）**（第 1 輪 88 分，補齊 `#copySummary` 離線 `execCommand('copy')` 回退、阿拉伯文 RTL 加號 LRI 隔離與 `#mobileHeroOut` `dir="auto"`、列印隱藏 `#lawReviewBanner` 與手機分頁去重後複驗達 93 分）。

## GitHub 儲存庫、Pages 與公開目錄狀態
- **本機 Git**：已初始化 `main` 分支並完成乾淨本機提交（`v001 · Beta`）。
- **待辦（GH 單線解耦）**：**待 GH 發布員統一建倉（`peterkuo/sa-spl-size`，Public）、推送 `main`、啟用 GitHub Pages（`main` `/` 根目錄）與投遞 `directory-queue`（標註 `data-region="SA"`、`Beta` 標籤）**。
- **預計 Pages 正式網址**：`https://peterkuo.github.io/sa-spl-size/`
- **Local 測試清單**：已透過 `catalog.mjs --add sa-spl-size "Saudi Post SPL Size & Rate"` 登記。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-28T03:04:28.885Z
- **GitHub 儲存庫**：https://github.com/peterkuo/sa-spl-size（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/sa-spl-size/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs sa-spl-size --sync --queue` 投遞至 `webApps` 待合批收錄。
