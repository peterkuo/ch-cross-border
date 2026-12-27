# ch-cross-border 專案交接

## 專案定位與地區標記
- **產品名稱**：CH Cross-Border Permit & Tax（中文：瑞士跨境通勤 Grenzgänger 自檢）
- **Slug / Repo**：`ch-cross-border` / `peterkuo/ch-cross-border`（待建倉）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`CH`**（Switzerland，公開清單將標記 `data-region="CH"`）。
- **語系政策**：Beta 期產品內文 UI 提供 `de` + `en`（其餘語系自動回退 `en`）；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並註明瑞士（CH）。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首純文字低調顯示 `v001 · Beta by TaiOne`）。
- **雙導流按鈕**：`#moreApps`（`https://peterkuo.github.io/webApps/`）置於「？」彈窗底部 `#feedback` 旁；`#share` 依 R053 置於「？」彈窗頂端，主頁不放分享與導流連結。

## 預覽編號與離線單檔
- 執行 `node tools/icons.mjs` 產生圖示、`node tools/prepare-preview.mjs` 確認 `v001` 並建置 `offline.html`。
- `offline.html` 為單檔零 CDN 離線包，僅保留 `#moreApps` 與 `#feedback` 精確白名單外部連結，含完整 MIT License。

## 本機預覽、測試與共用庫檢查指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs ch-cross-border --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs ch-cross-border
```

## GitHub 儲存庫、Pages 與發布狀態（GH 單線解耦）
- **狀態**：**已完成本機 `main` 分支乾淨提交，待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**。
- **預計 GitHub 儲存庫**：`https://github.com/peterkuo/ch-cross-border`（Public，主分支 `main`）
- **預計 Pages 正式網址**：`https://peterkuo.github.io/ch-cross-border/`（部署來源：`main` `/` 根目錄）
- **公開清單投遞規格**：`data-region="CH"`、**(A) 類硬地區限定**、`Beta` 標籤。
- **Local 測試清單**：已透過 `node C:\projects\webApp\webapp-kit\tools\catalog.mjs --add ch-cross-border "CH Cross-Border Permit & Tax"` 登記。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `icons/app-180.png`、`192.png`、`512.png`）
- `node tools/prepare-preview.mjs`：PASS（`v001`，同步產出 `offline.html`）
- `node --test tools/verify.mjs`：PASS
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs ch-cross-border --strict`：PASS
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs ch-cross-border`：PASS（重度併發槽位保護下執行）

## 免責與 2025–2026 官方常數來源
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 法規來源：CH–DE Art. 15a DBA（4.5% 預扣上限＋`Gre-1`＋60-Tage-Regel）、CH–FR 雙邊協議（8 Accord 州 BE/BS/BL/JU/NE/SO/VD/VS 0% CH＋45 夜上限、GE 1973 協議、40% 遠距稅務上限）、CH–IT 2024–2026 新協議（20 km 邊境帶新制 80% CH＋€10,000 免稅額 vs 舊制 100% CH＋25% 遠距上限）、EU Reg. 883/2004（25% 社保門檻）與多邊遠距框架協議（A1 <50%）。

## 已知限制與下一步
- 本機試算採標準全國／雙邊協定閥值，各州具體 Quellensteuer 稅率表與企業內部遠距政策以雇主及州稅務局為準。
- 下一步：由「GH 發布員」依序建倉推送、啟用 Pages 與投遞 `directory-queue`；日後轉正前補齊 18 語系 UI 與 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T21:47:47.447Z
- **GitHub 儲存庫**：https://github.com/peterkuo/ch-cross-border（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/ch-cross-border/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs ch-cross-border --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
