# 💰 記帳本

放在 GitHub Pages 上的記帳網頁，資料自動存進你自己的 Google Sheet。

- 類別：餐費、交通費、娛樂費、購物、生活用品、居住、醫療、其他（可在 `index.html` 最上面的 `CATEGORIES` 修改）
- 儀表板：**日 / 月 / 年** 切換，可看總支出、平均、和上一期比較、趨勢長條圖、類別圓餅圖、明細
- 手機、電腦都能用，支援深色模式
- 還沒連 Google Sheet 前是「本機模式」，資料存在瀏覽器；連線時可以一鍵匯入

## 檔案

| 檔案 | 用途 |
|---|---|
| `index.html` | 網頁本體，放到 GitHub |
| `Code.gs` | Google Apps Script 後端，貼到 Google Sheet 裡 |

---

## 設定步驟

### 1. 建立 Google Sheet + Apps Script

1. 到 [Google Sheets](https://sheets.google.com) 建一個新的試算表（名稱隨意，例如「記帳本」）。
2. 上方選單 **擴充功能 → Apps Script**。
3. 把編輯器裡原本的內容全部刪掉，貼上 `Code.gs` 的全部內容，按 💾 儲存。
4. **（強烈建議）設定密碼**：左側 ⚙ **專案設定** → 最下面 **指令碼屬性** → **新增指令碼屬性**
   - 屬性：`TOKEN`
   - 值：自己想一組密碼（例如 `my-secret-1234`）

   沒設的話，任何拿到網址的人都能讀寫你的帳。

### 2. 部署成網頁應用程式

1. 右上角 **部署 → 新增部署作業**。
2. 左邊齒輪選 **網頁應用程式**。
3. 設定：
   - 執行身分：**我**
   - 誰可以存取：**所有人**
4. 按 **部署**，第一次會要求授權：選你的帳號 → 若出現「Google 尚未驗證這個應用程式」，點 **進階 → 前往（不安全）** → **允許**。（這是你自己寫的程式，所以會有這個提示）
5. 複製 **網頁應用程式網址**（長得像 `https://script.google.com/macros/s/AKfy.../exec`）。

### 3. 放上 GitHub Pages

1. 在 GitHub 建一個新的 repository（例如 `expense-tracker`，Public）。
2. **Add file → Upload files**，上傳 `index.html`（`README.md` 可一起傳）→ Commit。
3. 到 repo 的 **Settings → Pages**：
   - Source：**Deploy from a branch**
   - Branch：**main**，資料夾 **/ (root)** → Save
4. 等 1～2 分鐘，網址會是 `https://<你的帳號>.github.io/expense-tracker/`。

### 4. 連接

打開網頁 → 右上角 ⚙ → 貼上第 2 步的網址、填入第 1 步的密碼 → **測試並儲存**。

右上角顯示「已連線 Google Sheet」就完成了。第一次記帳時，試算表裡會自動多出一個「記帳」分頁。

> 網址和密碼只存在你這台裝置的瀏覽器裡，**不會**出現在 GitHub 上。換手機或電腦時，要在那台裝置上再設定一次。
> 手機可以用瀏覽器的「加入主畫面」，用起來就像 App。

---

## 常見問題

**修改了 Code.gs 之後沒生效？**
Apps Script 要重新發佈：**部署 → 管理部署作業 → ✏ 編輯 → 版本選「新版本」→ 部署**。這樣網址不會變。（不要按「新增部署作業」，那會產生新網址）

**可以直接在 Google Sheet 裡打字記帳嗎？**
可以。在「記帳」分頁新增一列，填 日期 / 類別 / 金額（ID 留空），網頁重新整理後就會讀到，ID 會自動補上。

**出現「密碼錯誤」？**
網頁設定的密碼和 Apps Script 指令碼屬性 `TOKEN` 的值要一模一樣。

**想新增類別？**
編輯 `index.html` 裡的 `CATEGORIES`，加一行 `{ name: '寵物', icon: '🐶', color: '#f4a261' },`，重新上傳即可。
