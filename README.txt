TRAVEL NOTE｜入門版
1. 先在 GitHub 建立一個 Public repository，名稱建議 travel-note。
2. 將本資料夾內所有檔案上傳到 repository 根目錄（不要連同外層資料夾一起上傳）。
3. Repository → Settings → Pages → Build and deployment，Source 選 Deploy from a branch。
4. Branch 選 main，資料夾選 /(root)，按 Save。
5. 等待約數分鐘，GitHub Pages 會提供網址。
6. iPhone 用 Safari 開啟網址 → 分享 → 加入主畫面。首次請保持連網，讓離線檔案快取完成。
7. 更新時由管理者修改 data.json 並發布；友人重新連網開啟後檢查更新。

注意：
- 本版本是靜態PWA示範，尚未加入正式地圖底圖、餐廳資料與訂房附件。
- 不要把訂房PIN、護照資料、付款資訊或未遮蔽的訂單放在公開repository。
- 更新程式時若修改快取檔案，請同步調整 sw.js 的 CACHE 名稱，例如 travel-note-v2。
