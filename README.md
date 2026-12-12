# MELODY TILES — Rhythm Studio

一款支援桌面與手機瀏覽器的霓虹風格四軌道音樂節奏遊戲，開箱即玩，無需額外建置工具。

## 功能特色

- 五首內建原創歌曲（含和弦伴奏與電鋼琴感主旋律音效）
- 支援匯入本機 MP3 / WAV / M4A 音樂，自動分析節奏點與估算 BPM
- EASY / NORMAL 雙難度切換
- 支援四軌道點擊觸控與鍵盤 `D` / `F` / `J` / `K`（`Space` 暫停／繼續）
- `PERFECT` / `GREAT` / `GOOD` / `MISS` 判定、動態分數、連擊、生命值與結算畫面
- 伴奏開關、伴奏音量、演奏音效音量與震動回饋設定
- 使用 `localStorage` 自動保存各曲目與難度的最高分紀錄
- 支援直接雙擊 `index.html` 在本機遊玩，或部署至 GitHub Pages

## 專案結構

```text
.
├── index.html
├── README.md
├── .nojekyll
├── .gitignore
├── css/
│   └── style.css
└── js/
    ├── audio.js
    ├── game.js
    ├── main.js
    ├── renderer.js
    ├── songs.js
    └── storage.js
```

## 上傳至 GitHub 並啟用 GitHub Pages

1. 在 GitHub 建立一個新的公開（Public）Repository。
2. 將此資料夾內的**所有檔案與子資料夾**（`index.html`、`README.md`、`.nojekyll`、`.gitignore`、`css/`、`js/`）上傳到 Repository 根目錄。
3. 前往 Repository 的 **Settings → Pages**。
4. 在 **Build and deployment** 選擇 **Deploy from a branch**。
5. 分支選擇 `main`、資料夾選擇 `/(root)`，按下 **Save** 後等待約 1 分鐘即可透過生成的網址遊玩。
