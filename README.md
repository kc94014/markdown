# MELODY TILES — Rhythm Studio

一款支援桌面與手機瀏覽器的純前端四軌道音樂節奏遊戲，結合 Web Audio API 即時多樂器合成、1024-pt STFT 頻譜起音偵測、音畫延遲校準與響應式雙視圖介面。

## 系統架構（Architecture）

```mermaid
flowchart LR
  UI["main.js<br/>雙視圖介面 & STFT 分析"] --> Game["game.js<br/>判定狀態機 / 長押 & 雙押"]
  Game --> Audio["audio.js<br/>Web Audio 合成器 & 空間殘響"]
  Game --> Render["renderer.js<br/>Canvas 特效 / FEVER 光束"]
  Game --> Songs["songs.js<br/>10 首經典主旋律與伴奏"]
  Game --> Store["storage.js<br/>最高分 & 延遲校準儲存"]
```

## 核心功能與技術亮點

- **雙視圖一頁式響應式設計**：先在選歌大廳挑選曲目（支援主題旋律試聽、最高分徽章、樂器標籤）、難度與延遲校準，確認後再切換至 `100dvh` 無捲動專注演奏畫面。
- **10 首無版權經典名曲與真實演奏感**：內建歡樂頌、小星星、給愛麗絲、卡農、土耳其進行曲、命運交響曲、天鵝湖、小夜曲、綠袖子、藍色多瑙河，方塊對應真實主旋律音高與拍值，並依曲風切換鋼琴、鋼片琴、豎琴、弦樂、合成器與空間殘響。
- **長押（Hold）與雙押和弦（Dual）機制**：長音符呈現發光延長光帶並持續觸發粒子火花與連擊加分；`NORMAL` 模式重拍加入雙押和弦連線。
- **STFT 頻譜通量分析（`analyseAudio`）**：採用 1024 點 Radix-2 FFT + Hann 窗函數計算低／中高頻半波整流頻譜通量，搭配 Comb-Filter BPM 估算與八分音符節拍網格對齊。
- **音畫延遲校準（Audio Offset Calibration）**：提供 `-150ms ~ +150ms` 手動微調與 8 拍 120 BPM 聽拍自動校準精靈，補償藍牙耳機或裝置延遲。
- **連續完美 FEVER 特效**：連擊完美觸發垂直光束、擴散衝擊波、星空加速、邊框霓虹光暈與微震動。

## 自動化測試（Unit Tests）

```bash
node tests/run-tests.js
```

## 上傳至 GitHub 並啟用 GitHub Pages

1. 在 GitHub 建立新的公開（Public）Repository。
2. 將此資料夾內的所有檔案與資料夾（`index.html`、`README.md`、`.nojekyll`、`.gitignore`、`css/`、`js/`、`tests/`）上傳到 Repository 根目錄。
3. 到 **Settings → Pages → Build and deployment** 選擇 **Deploy from a branch**，分支選 `main`、路徑選 `/(root)` 後儲存。
