# sa-spl-size 專案規範

- 顯示名稱：**Saudi Post SPL Size & Rate**（中文：沙烏地郵政 SPL 體積重運費 / 阿拉伯文：حاسبة وزن وشحن سبل）。
- 地區分類：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼 **`SA`**（`data-region="SA"`）。僅適用沙烏地阿拉伯境內郵政（Saudi Post / SPL）國內包裹體積重與 ZATCA 15% VAT 試算。
- 語系政策：Beta 期產品內文 UI 支援雙語 `[ar, en]`（其餘瀏覽器首選語系回退 `en`），`#language` 依 `R127` 收折於「？」彈窗頂端；`tools/directory-names.json` 備齊全 18 語系簡短名稱並附沙烏地阿拉伯地區標示；轉正式版前須補齊全 18 語系 UI 與 5 角色 Persona QA。
- 法規與免責（`R130`）：`calc.js` 導出標準 `LAW_META`（`region: 'SA'`、`taxYear: '2025-2026'`、`reviewDue: '2027-01-01'`）；系統日期跨過 `reviewDue` 時顯示低調黃色警示條並保持開放試算；結果區旁與「？」內齊備免責三要素。
- 雙導流：`#moreApps` 僅置於「？」彈窗底部；`#share` 依 `R053` 置於「？」彈窗頂端。
- 版本與測試：修改後須執行 `node tools/icons.mjs`、`node tools/prepare-preview.mjs`、`node --test tools/verify.mjs`、`node ../webapp-kit/tools/stability-lint.mjs . --strict` 與 `node ../webapp-kit/tools/stability-smoke.mjs .`。
