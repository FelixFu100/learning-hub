# Felix Learning OS · 閱讀學習與個人進度追蹤總控平台

> 個人閱讀學習排程與跨平台進度總控 PWA（支援 MacBook / iPhone / Android 平板離線使用），同步導入 **Engineering Lab（硬體研發學習中心）** 與 **TOEIC Learning Center（多益學習中心）**，並內建可擴充插件架構以無痛導入未來的 **求職履歷平台**、**運動健身進度控管平台** 等自訂系統。

## 核心功能

1. **總控儀表板（Dashboard）**
   - 今日排程進度環、連續天數（Streak）、本週投入時數、TOEIC 考試倒數。
   - 一目了然的跨平台完成度卡片（硬體研發 70 堂、TOEIC 600→800+、閱讀書房，加上預留的求職與健身擴充插槽）。
   - 內建離線 SVG 視覺化：近 7 天跨領域堆疊柱狀圖 + 近 12 週學習打卡熱力圖。

2. **智慧學習時間排程器（Smart Scheduler）**
   - 內建 3 套黃金排課範本（均衡黃金版 18.5h/週、TOEIC 考前衝刺版、硬體研發深度實作版）。
   - 支援「每日時間軸」與「一週課表總覽」雙檢視、自訂時段與重複星期。
   - 內建 **專注計時器（25/50/90 分鐘與自訂）**，結束自動計入學習時數並勾選排程。
   - 一鍵匯出 **`.ics` 週期行事曆**，直接匯入 Apple Calendar / Google Calendar。

3. **閱讀學習書房（Reading Studio）**
   - 追蹤技術原典、英文精讀教材與成長書單的頁數/章節進度，自動計算每日建議閱讀量。
   - 支援書摘、金句與行動清單筆記，並可一鍵匯出 Markdown 讀書筆記。

4. **已導入課程中心（Synced Courses Hub）**
   - **硬體研發學習中心**：完整導入 70 堂課程（`L01–L50` + `F01–F20`）、12 週進修課表、高優先 22 堂與 6 大實作作品集（`P01–P06`）；同網域支援雙向回寫 `felix-engineering-lab-v2`。
   - **TOEIC 多益學習中心**：同步考試倒數、每日 20 字配額（8 核心 + 5 商務 + 4 進階 + 3 搭配）、10 大主題分類、6 大備考階段進度與模擬考分數折線圖。

5. **可擴充模組架構（`felix-hub-module-v1`）**
   - 預先建立「投遞履歷與求職追蹤平台」與「運動健身進度控管平台」兩個標準預留插槽，可立即試用里程碑管理，待未來獨立平台完成後直接綁定網址與同步方式（`same-origin-ls` / `github-gist` / `apps-script` / `json-url`）。
   - 支援隨時新增無限個自訂擴充模組，自動整合進儀表板、排程器、專注計時與投入熱力圖。

## 跨平台同步建議部署方式

因為您的 **Engineering Lab**（`https://felixfu100.github.io/engineering-lab/`）與 **TOEIC Learning Center**（`https://felixfu100.github.io/toeic-learning-center/`）皆託管於 `https://felixfu100.github.io`：
- 將本資料夾部署至 GitHub Pages（如 `https://felixfu100.github.io/learning-hub/`）後，即可在同一瀏覽器自動讀取同網域的 `felix-engineering-lab-v2`（localStorage）與 `ToeicLearningCenterDB`（IndexedDB）。
- 跨裝置（iMac / iPhone / Android 平板）時，可於「跨平台與雲端同步」設定 GitHub Private Gist Token 與 TOEIC Google Drive Apps Script 網址，即可完成跨裝置無損同步。

## 本機執行

```bash
cd learning-hub
npx serve .
```
或直接以任何靜態伺服器開啟 `index.html`。
