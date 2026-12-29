---
title: 參考文獻管理軟體
---
## EndNote

Clarivate所發行的參考文獻管理軟體，具有匯入書目、自動下載全文等等功能，利於撰寫論文時插入引用文獻並轉換參考書目格式。還可以建立群組進行歸類。

[軟體下載](https://research.lib.ncku.edu.tw/er/geter/DB000000563){.btn}

| 版本 | 講義 | 完整教材 | 線上課程 |
| --- | --- | --- | --- |
| 2025版 | [講義](https://medlib.lib.ncku.edu.tw/medlib/about/coursedoc/view.php?name=EndNote2025_medlibManual.pdf) | [完整教材](https://medlib.lib.ncku.edu.tw/medlib/about/coursedoc/view.php?name=EndNote2025_materials.zip) | [線上課程](https://ge.ncku.edu.tw/mod/hvp/view.php?id=16889) |
| 21版 | [講義](https://medlib.lib.ncku.edu.tw/medlib/about/coursedoc/view.php?name=EndNote21_medlibManual.pdf) | [完整教材](https://medlib.lib.ncku.edu.tw/medlib/about/coursedoc/view.php?name=EndNote21_materials.zip) | [線上課程](https://ge.ncku.edu.tw/mod/hvp/view.php?id=16889) |
| X9版(含以下) | [講義](https://medlib.lib.ncku.edu.tw/medlib/about/coursedoc/view.php?name=EndNoteX9_medlibManual.pdf) | [完整教材](https://medlib.lib.ncku.edu.tw/medlib/about/coursedoc/view.php?name=EndNoteX9_materials.zip) | [線上課程](https://ge.ncku.edu.tw/mod/page/view.php?id=7491) |

- Online版：[21版以上](https://web.endnote.com/) | [20版以下](http://myendnoteweb.com)
  (每個帳號建議僅對應一個EN Library，否則所有EN Libraries都可能混成為一個 Library)
- App版：[iOS](https://apps.apple.com/tw/app/endnote/id593994211)
- Term List (more): [Science and Engineering](https://medlib.lib.ncku.edu.tw/medlib/about/EndNoteFile/view.php?name=Science%20and%20Engineering_UBC.txt) (參考UBC Library整理)
  將此文字檔儲存到EndNote安裝路徑的資料夾內:
  \[Win\]  C:\\Program Files(x86)\\EndNote 2025\\Terms Lists\\
  \[Mac\]  Applications: EndNote 2025: Terms
- [EndNote 找全文](full-text.md#endnote-find-full-text)
- <strong>EndNote for GenAI 摘要快速對接引用:</strong> [講義](https://medlib.lib.ncku.edu.tw/medlib/about/coursedoc/view.php?name=EndNote%20for%20AI%20Citations.pdf) <strong>|</strong> [講義+練習檔](https://medlib.lib.ncku.edu.tw/medlib/about/coursedoc/view.php?name=EndNote%20for%20AI%20Citations.zip) <strong>|</strong> [育才網錄影](https://ge.ncku.edu.tw/mod/hvp/view.php?id=26410)
- 其他: [補充練習與FAQ](https://medlib.lib.ncku.edu.tw/medlib/about/coursedoc/view.php?name=EndNote_%E8%A3%9C%E5%85%85%E7%B7%B4%E7%BF%92%E8%88%87FAQ.pdf)  |  [文獻篩選流程管理](systematic-review.md#s-9db5a970)
- [原投稿A期刊要求的內文引用的前置需有空格，但改投B期刊為不需空格，如何處理？]
<details>
<summary><strong>原投稿A期刊要求的內文引用的前置需有空格，但改投B期刊為不需空格，如何處理？</strong></summary>

![圖示：原投稿A期刊要求的內文引用的前置需有空格，但改投B期刊為不需空格，如何處理？](../../static/img/endnote-faq-1.webp)

**答：** 透過EndNote Style編輯處理空格有無，會導致其他Word排版問題，因此並不建議。請參考以下說明：

(1) 在Word的EN工具列，點選暫時移除套用EN格式，則內文引用暫時顯示如下圖黃標

- \[Win\] Convert Citations and Bibliography > Convert to Unformatted Citations
- \[Mac\] Tools > Convert to Unformatted Citations

![圖示：在Word的EN工具列，點選暫時移除套用EN格式，則內文引用暫時顯示如圖黃標](../../static/img/endnote-faq-2.webp)

(2) 執行尋找及取代

- \[Win\] 按Ctrl+H；\[Mac\] 需先找到「[進階尋找及取代](word-editing.md#find-replace-mac)」功能
- 輸入尋找目標：「 {」，即空格+大括弧
- 輸入取代為：「{」，即大括弧，如下圖

(投稿需求反之時，即將兩項條件互調)

接著，按「全部取代」

![圖示：按「全部取代」](../../static/img/endnote-faq-3.webp)

(3) 再點選Word的EN工具列 Update Citations and Bibliography恢復套用之B刊格式，即完成。

![圖示：點選Word的EN工具列 Update Citations and Bibliography恢復套用之B刊格式](../../static/img/endnote-faq-4.webp)

</details>

## EndNote Styles {#endnote-styles}

### 找現成格式？ {#s-64c9d07b}

1. <strong>EndNote內建：</strong>安裝EN時，若選擇Custom自訂安裝，並指定安裝Additional Styles，即可有現成的7,000+個格式；若您的格式只存在約600種，可以選擇修正安裝，詳見[講義](https://medlib.lib.ncku.edu.tw/medlib/about/coursedoc/view.php?name=EndNote21_medlibManual.pdf)p.2安裝。
   <strong>［Win］</strong>
   &emsp;(1) 至控制台＞程式和功能（或稱程式集） > EndNote > 變更 > Modify，即可選擇補安裝。
   &emsp;(2) 或重新執行EndNote安裝程式 > 出現並選取Modify，即可選擇補安裝。
   <strong>［Mac］</strong> 打開EndNote，並點選功能表EndNote > Customizer > 勾選Output Stypes，即可完整安裝。
2. [EndNote官網](https://endnote.com/downloads/styles/)<strong>：</strong>提供更新或新增的Output Styles，請點選Help > EndNote Output Styles，可用搜尋或瀏覽方式找到。例最新版APA 7th、AMA 11th。
3. <strong>期刊出版社網站：</strong>若有提供，通常在for Authors或投稿規範中可見
4. <strong>醫圖自製格式 (200+個 .ens 檔案)：</strong>
   <strong>(1)</strong> [單筆下載](https://docs.google.com/spreadsheets/d/1UTNVCROeLwstx92DLUmwSSnrFR51a1JoBJCDJdTMJxg/edit?usp=sharing)  (測試版，歡迎使用)
   <strong>(2)</strong> [整包下載](https://medlib.lib.ncku.edu.tw/medlib/about/coursedoc/view.php?name=EndNoteStylesFilters.zip)  (下載後請解壓縮 ，並依照說明儲存)

### 儲存指定路徑

無論自哪裡獲得EndNote Style，都應儲存兩個指定路徑之一。

- <strong>路徑(1)－使用者路徑</strong>
  <strong>（建議非官網下載的自製或他製格式儲存於此，EN版本更新仍可保留）</strong>；
  <strong>\[Win\]</strong> C:\\Users(電腦使用者名稱)\\Documents(文件)\\Endnote\\Styles\\
  <strong>\[Mac\]</strong> Mac OS: 文件Documents: EndNote: Styles
- **路徑(2)－系統內建路徑**
  <strong>\[Win\]</strong> C:\\Program Files(x86)\\EndNote #\\Styles\\
  <strong>\[Mac\]</strong> Mac OS: 應用程式Applications: EndNote #: Styles
- 進階技巧: 欲在多台電腦可以同步取用使用者路徑Styles，您也可變更路徑(1)為電腦的指向的雲端空間（Dropbox等）同步資料夾下。變更方式為：Edit > Preferences > Folder Locations > Select Folder（選擇欲指定的雲端空間之同步資料夾）。並在需要使用到的私人電腦皆進行相同設定。

### 求客製格式！ {#s-10d9f32b}

- <strong>醫圖幫你做:</strong>  請將期刊名稱與期刊網址寄至[medref@libmail.lib.ncku.edu.tw](mailto:medref@libmail.lib.ncku.edu.tw)，大約需要1-3個工作天
- <strong>自己動手做:</strong> 參考[講義](https://medlib.lib.ncku.edu.tw/medlib/about/coursedoc/view.php?name=EndNoteStylesDIY.pdf)  (或[完整教材](https://medlib.lib.ncku.edu.tw/medlib/about/coursedoc/view.php?name=EndNoteStylesDIY.zip)<strong>) |</strong> [影片](https://ge.ncku.edu.tw/mod/hvp/view.php?id=21337)來自製或修改格式

## Mendeley {#mendeley}

[軟體下載](https://research.lib.ncku.edu.tw/er/geter/DB000000602){.btn}

Elsevier所推出的免費版文獻管理軟體，提供個人帳號2GB儲存空間，透過模組化平台管理參考文獻資料，並具有社群互動功能。

## Zotero {#zotero}

[軟體下載](https://www.zotero.org/){.btn}

- 一款開放原始碼的免費文獻管理軟體，藉由撰寫程式高手們貢獻各種外掛功能提供各界免費使用。
- Zotero優勢 (相較於EndNote): 提供中英文介面，結合瀏覽器擴充功能能匯入各種資料類型的書目、在下載書目後即自動抓取全文、自動辨識重複項目，插入引用外還能插入筆記等。
- [講義](https://medlib.lib.ncku.edu.tw/medlib/about/coursedoc/view.php?name=Zotero%20manual_%E6%88%90%E5%A4%A7%E9%86%AB%E5%9C%96.pdf)

