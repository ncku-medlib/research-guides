# 研究週期指引網站

日常維護請看 [維護說明](維護說明.md)。

中英雙語的純靜態網站。內容是 Markdown，建置後的 `dist/` 可放在任何網頁主機，不需要資料庫或 PHP。

## 修改內容

| 想改什麼 | 改哪裡 |
| --- | --- |
| 頁面文字與連結 | `content/zh/*.md`（中文）、`content/en/*.md`（英文） |
| 選單順序、首頁文字、外部連結 | `site.json` |
| 圖片 | 放進 `static/img/`，內文寫 `![圖片說明](../../static/img/檔名)` |
| 整站配色 | `site.json` 的 `theme`：`navy` 深海藍、`lake` 湖水藍、`sky` 天空藍、`mist` 霧灰藍、`indigo` 靛藍 |
| 首頁六張卡片的順序 | `site.json` 的 `cardOrder`，數字是階段編號（循環花與上方選單維持 1 到 6） |
| 暫時隱藏某一頁（中英文一起） | `site.json` 的 `hidden`，填檔名；內容檔保留，移除後就會恢復 |

左側選單的分類小標：在 `site.json` 的 `items` 裡加一行 `{ "heading": "文書工具" }`，後面的頁面就會列在這個小標下。

| 頁尾的聯絡電話與 email | `site.json` 的 `contact`，中英文各填一次；留空就不顯示 |
| 右側協助欄 | `site.json` 的 `asides` |
| 版面細節 | `static/style.css` |

- 新增頁面：建立 `.md` 檔（開頭照其他檔案寫 `title`），再把檔名加進 `site.json` 的對應階段。
- 中英文檔名相同，就會互相切換；只有一種語言的頁面，切換時會到另一語言的首頁。
- 連到站內其他頁寫 `[文字](full-text.md)`。要連到某個段落，在標題後加 `{#代號}`，連結寫 `full-text.md#代號`。

- 頁籤：有兩個以上 `##` 標題的頁面，每個標題會自動變成一個頁籤。要整頁一起顯示（例如有先後步驟的頁面），在檔案開頭加一行 `layout: page`。
- 按鈕：在連結後面加 `{.btn}`，例如 `[軟體下載](網址){.btn}`。
- 提供下載的檔案：放進 `static/files/`，用 `[名稱](../../static/files/檔名.pdf)` 連結。PDF 會另開視窗，其他檔案直接下載。
- 首頁的六階段循環圖由 `site.json` 的六個階段自動產生，圖示畫在 `build.mjs` 的 `PATHS`，顏色由 `site.json` 的 `flower` 切換：`two` 兩色、`six` 六色、`mono` 同色系深淺。

## 建置

需要 Node.js 20 以上。

    npm ci
    npm run build

站內連結失效、圖片遺失或頁面沒列入選單時，建置會停下並指出位置。完成後用瀏覽器開啟 `dist/index.html` 就能預覽。

## 發布

- **GitHub Pages**：推送到 `main` 分支後，在 repo 的 Settings → Pages 把 Source 設為 GitHub Actions。之後每次修改都會自動發布。
- **圖書館主機**：把 `dist/` 裡的檔案全部上傳到網站資料夾，子目錄也可以。

## 流量統計

使用統計用 GoatCounter：把網站代碼（`代碼.goatcounter.com` 的前段）填進 `site.json` 的 `goatcounter` 就會啟用，檔案下載和切換頁籤的次數也會一起記錄；留空就不統計。

原站的 GA4 代碼保留在 `site.json`，目前關閉。正式上線時把 `enabled` 改成 `true`。
