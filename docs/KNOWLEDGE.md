# ch-cross-border 專案知識庫

## 🎯 願景、憲法與真人原話（神聖不可動）
- 產品定位：**瑞士跨境通勤 Grenzgänger 自檢（CH Cross-Border Permit & Tax）**，屬於 `(A)` 類硬法規／硬格式地區限定 App，`data-region="CH"`，版本 `v001 · Beta`。
- 核心痛點：協助德國（`DE`）、法國（`FR`）、義大利（`IT`）跨境赴瑞士工作之 Permit G 通勤者，於本機即時自檢雙邊稅制門檻（DE 4.5%＋60-Tage-Regel、FR 8 個 Accord 州 0%＋45 夜與 40% 遠距上限／GE／其他州、IT 20km 邊境帶新舊制與 25% 上限）及歐盟 25%／A1 框架 <50% 社保門檻與每週返鄉規則。
- 雙導流與極簡原則：`#moreApps` 固定置於「？」說明彈窗底部、`#share` 依 R053 純個人試算歸類置於「？」說明彈窗頂端，守住主頁極簡與零上傳隱私底線。

## 💡 給人看的技術真相與決策依據
- **社保門檻與稅務門檻必須分開判斷**：即使雇主為員工申請了歐盟多邊遠距框架協議 A1 豁免（讓社保 AHV/BVG 可在遠距 <50% 時留在瑞士），法國雙邊稅務遠距上限仍為 **40%**、義大利邊境稅制遠距容忍仍為 **25%**；`calc.js` 刻意將 `socialStatus` 與 `taxStatus` 獨立運算，避免使用者誤以為拿到 A1 就可遠距 49% 而觸發鄰國補稅風險。
- **DE 60 天 vs FR Accord 45 夜**：`FR` 僅 8 個 Accord 州（BE/BS/BL/JU/NE/SO/VD/VS）適用 45 夜不返家門檻，日內瓦（GE）與其他州無此 0% 豁免；`DE` 全境適用 Art. 15a 60 夜門檻（需 `Gre-1` 證明先鎖定 4.5% 預扣）。

## ⭐ 核心決策與踩坑解法
- `(A)` 類 Beta 階段 UI 語系僅提供 `de` 與 `en`（其餘首選語系依 `languages.md` 自動回退 `en`），`tools/directory-names.json` 已補齊全 18 語系簡短名稱並標記瑞士。
- `tools/verify.mjs` 與 `tools/history.mjs` 同時白名單放行 `#moreApps`（精確網址 `https://peterkuo.github.io/webApps/`）與 `#feedback`，並嚴格檢查主頁不得出現 `#moreApps`。

## 📥 近期收件區
- 2026-12-27：由 Phase 2 產線建立 `v001 · Beta` 本機版，待「GH 發布員」統一建倉、推送、啟用 Pages 與投遞 `directory-queue`。
