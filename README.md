# 🟩 AED 立體拆解教室

牆上的 AED 急救箱打開後，變成一座可以拆的教具：在 3D 校園急救教室裡拆解一台放大的黃色 AED，觀察 14 個零件、心電判讀與雙相電擊原理，並跟著人物演練「叫叫CABD」急救流程，最後做測驗。

> 🌐 線上展示：`https://<你的帳號>.github.io/aed-exploded-classroom/`（依下方步驟部署後即可使用）

## ✨ 功能特色

- **認識**：互動 3D 校園場景，點選標籤進入各單元。
- **拆解**：14 個零件可旋轉、縮放、拖曳組裝，引線標籤指向零件。
- **原理**：心電圖即時繪製，雙相電擊電流路徑動畫。
- **演練**：人物動畫示範叫叫CABD，CPR 110 次／分節拍、按壓計數。
- **測驗**：情境題即時回饋與進度條。

**使用技術**：Three.js r160（ES Module + importmap）· RoundedBoxGeometry · RoomEnvironment · GSAP 3.12 · Tone.js 14.8

## 📁 檔案架構

```text
03-aed-exploded-classroom/
├── css/
│   └── style.css
├── icons/
│   ├── apple-touch-icon.png
│   ├── favicon-32.png
│   ├── icon-192.png
│   ├── icon-512.png
│   ├── icon.svg
│   └── maskable-512.png
├── js/
│   ├── app.js
│   └── pwa.js
├── .gitignore
├── .nojekyll
├── index.html
├── manifest.webmanifest
├── README.md
└── sw.js
```

| 檔案 | 說明 |
| --- | --- |
| `index.html` | 首頁（HTML 結構、importmap） |
| `css/style.css` | 樣式＋RWD 設定 |
| `js/app.js` | 主程式（ES Module） |
| `js/pwa.js` | 註冊 Service Worker |
| `manifest.webmanifest` | PWA 設定（名稱、主題色、圖示） |
| `sw.js` | Service Worker（離線快取） |
| `icons/` | App 圖示：SVG、192／512 PNG、maskable、Apple Touch Icon |
| `.nojekyll` | 讓 GitHub Pages 直接提供靜態檔案，不經 Jekyll 處理 |

## 🛠️ 本次優化

- HTML／CSS／JS 分離，主程式改為外部 ES Module，可獨立快取。
- 加入 `modulepreload` 與 `preconnect`，提早下載 Three.js 模組；GSAP 改為 `defer`。
- 保留原本的效能設計（背景分頁暫停、像素比上限 1.75、減少動態效果偏好）。
- Service Worker 預先快取 Three.js 與 3 個附加模組、GSAP、Tone.js，第二次開啟起可離線使用。

## 📱 RWD 響應式設計

- 保留原本「桌機左 3D 右說明／手機上 3D 下說明＋底部分頁」設計。
- **新增手機橫式版面**：3D 在左、說明與分頁在右，不再上下擠壓。
- 超小螢幕（≤380px）字級微調；超寬螢幕（≥1600px）說明欄加寬。
- `100dvh` 修正手機瀏覽器網址列造成的高度跳動；支援瀏海與底部安全區域。

## 🚀 上傳 GitHub 並發布為 GitHub Pages

### 方法 A：使用網頁介面（免安裝）
1. 登入 GitHub → 右上角 **＋ → New repository**，名稱建議填 `aed-exploded-classroom`，設為 **Public**，按 **Create repository**。
2. 在新倉庫頁面點 **uploading an existing file**，把本資料夾**內的所有檔案與子資料夾**拖曳上傳（不要連同外層資料夾）。
   > 小提醒：`.nojekyll`、`.gitignore` 是隱藏檔，Windows 檔案總管請先開啟「顯示隱藏的項目」再拖曳。
3. 按 **Commit changes**。
4. 進入 **Settings → Pages**，Source 選 **Deploy from a branch**，Branch 選 **main / (root)**，按 **Save**。
5. 約 1–2 分鐘後即可開啟：`https://<你的帳號>.github.io/aed-exploded-classroom/`

### 方法 B：使用 Git 指令
```bash
cd 03-aed-exploded-classroom
git init
git add .
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/<你的帳號>/aed-exploded-classroom.git
git push -u origin main
```
之後同樣到 **Settings → Pages** 啟用。

## 💻 本機預覽

Service Worker 與 ES Module 需要透過 HTTP 伺服器開啟（直接雙擊 `index.html` 部分功能無法運作）：

```bash
# 擇一即可
python -m http.server 8080
npx serve .
```
然後瀏覽 <http://localhost:8080/>。

## 📲 PWA（可安裝、可離線）

- `manifest.webmanifest`：App 名稱、主題色、圖示（含 maskable 自適應圖示）。
- `sw.js`：Service Worker
  - 安裝時預先快取 App Shell（HTML／CSS／JS／圖示），並預先快取 Three.js（含 OrbitControls、RoundedBoxGeometry、RoomEnvironment）、GSAP、Tone.js。
  - 頁面導覽採「網路優先、離線回退」；其餘資源採「快取優先＋背景更新」。
  - 只清除本專案自己的舊快取，與同一個 `github.io` 網域下的其他專案互不干擾。
- 安裝方式：Chrome／Edge 網址列右側「安裝」圖示；iPhone Safari →「分享」→「加入主畫面」。
- **更新內容後**：請把 `sw.js` 最上方的 `CACHE` 版本號加 1（例如 `-v1.1.0` → `-v1.1.1`），使用者重新開啟兩次即會載入新版。

## 🌍 瀏覽器支援

需支援 WebGL 的現代瀏覽器：Chrome／Edge 90+、Firefox 90+、Safari 15+（iOS 15+）。

## ⚠️ 聲明

本網頁為**教學模擬**，心律波形、能量數值與操作畫面皆為概念示意，不能取代正式 CPR＋AED 訓練課程。
遇到真實緊急狀況請立即撥打 **119**，並依接線人員與 AED 語音指示操作。

## 📄 授權

- 教材內容與程式碼：請依您的需求自行選擇授權（例如 CC BY-NC-SA 4.0 或 MIT），並新增 `LICENSE` 檔案。
- 第三方函式庫：[three.js](https://threejs.org/)（MIT）、[GSAP](https://gsap.com/)（GreenSock 標準授權，免費使用）、[Tone.js](https://tonejs.github.io/)（MIT）。
