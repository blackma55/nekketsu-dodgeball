# 熱血高校躲避球部：NU-METAL MOBILE EDITION

經典 16-bit 像素風格《熱血高校躲避球部》手機觸控與電腦雙棲重製版！支援 **iOS / Android 手機雙拇指觸控操作**（直拿掌機上下分割／橫拿全螢幕懸浮搖桿）、**PWA 加入主畫面獨立啟動**，收錄 10 支世界隊伍（60 名球員）、18 種招牌必殺魔球、冰島打滑與非洲泥沼地形物理、賽前內外場調度、全明星自組隊、6 人無差別大亂鬥，以及 Web Audio 即時生成的 Drop-D Nu Metal 配樂引擎。

## 線上直接遊玩（GitHub Pages / PWA）

- **遊戲網址**：https://blackma55.github.io/nekketsu-dodgeball/
- **加入手機主畫面（PWA 全螢幕 App）**：
  - **iPhone (Safari)**：開啟上述網址後，點底部「分享」→「加入主畫面」，即可無網址列全螢幕啟動。
  - **Android (Chrome)**：開啟網址後點選「安裝應用程式 / 加到主畫面」，支援全螢幕與觸覺微震動回饋。

## 下載到本機離線遊玩

1. **免安裝單檔離線版（推薦！雙擊直接玩）**：
   - 直接下載倉庫根目錄的 `nekketsu-dodgeball-mobile.html`（或點 GitHub 右上角 `Code → Download ZIP` 解壓後開啟）。
   - 不需安裝 Node.js，在電腦或手機瀏覽器打開該 HTML 檔即可離線開戰。
2. **本機開發模式**：
   - 安裝 Node.js 20+ 後，於專案目錄執行：
     ```bash
     npm install
     npm run dev
     ```
   - 重新產出單檔離線版：
     ```bash
     npm run build && node scripts/build-standalone.mjs
     ```

## 操作按鍵
- **手機觸控**：左搖桿推到底（外圈發金光）自動進入助跑，達 5～8 步閃光時按 `🔥 投/接` 放地面魔球；助跑中按 `⏫ 跳躍` 到最高點閃藍光按 `🔥 投/接` 放空中魔球。
- **電腦鍵盤**：`WASD` 或 `方向鍵` 移動（雙擊左/右或按住 `Shift` 助跑）、`F / J / Z` 投球與接球、`G / K / X` 傳球與蹲下閃避、`H / L / 空白鍵` 跳躍。
- **同機雙人**：1P 使用 `WASD + F / G / H / 左Shift`；2P 使用 `方向鍵 + J / K / L / 右Shift`。
