---
title: AI回答引用查核
---

AI 回答附了出處，不代表出處真的支持那句話。這個工具是一份給 AI 用的查核步驟 (Skill)，安裝後把附有出處的 AI 回答貼給 AI，它會逐句對照原始文獻，整理成一張查核表。

適用於 OpenEvidence、Perplexity、Consensus、ChatGPT、Gemini 等附有出處的醫學回答；完全沒有附出處的回答不適用。

### 查核表會告訴您

- 引用的文獻是否存在，內容是否支持那句話
- 對象、介入、比較、結果、時間、條件，有沒有被誇大或漏掉
- 每句的判定與原文短句，以及 AI 讀到的是全文還是摘要
- 需要修改的句子，附上建議寫法

### 下載與安裝

三個檔案的查核步驟相同，只是配合各平台的上傳格式，選您使用的平台即可。下載後不用解壓縮，直接上傳。

| 平台 | 下載 | 上傳位置 |
|---|---|---|
| Claude | [Claude 版](../../static/files/ai-answer-citation-audit-claude.zip) | Customize > Skills > ＋ > Create skill > Upload a skill（需先開啟 Code execution） |
| ChatGPT | [ChatGPT 版](../../static/files/ai-answer-citation-audit-chatgpt.zip) | Plugins > Skills > Create > Upload from your computer（部分方案沒有上傳功能） |
| Gemini | [Gemini 版](../../static/files/ai-answer-citation-audit-gemini.zip) | Skills 頁面 > Create > Upload |

各平台的選單名稱與適用方案可能調整，請以平台當下的畫面為準。

### 使用方式

1. 貼上 AI 回答的全文，連同參考資料清單，輸入「查核引用」。
2. 先看初步報告。標示「暫定」的項目只讀到摘要，可以再提供全文請 AI 重新查核。
3. 依「你要做的事」欄位，打開原文核對並修改。

### 查核報告範例

同一個提問 (HIV 個案的認知行為治療)，分別由兩個 AI 查核：

- [Claude 查核報告 (PDF)](../../static/files/HIV_CBT_citation_audit_Claude.pdf)
- [ChatGPT 查核報告 (PDF)](../../static/files/HIV_CBT_citation_audit_ChatGPT.pdf)

兩份報告拆句的方式和部分判定並不相同，可見查核結果仍需要人工確認。

### 使用前留意

- 負責查核的 AI 也可能讀錯或漏讀。判定為「不支持」或「來源不存在」的項目，請務必自己打開原文確認。
- 查核的是「出處支不支持這句話」，不能取代臨床判斷；用藥請對照最新指引。
- 請勿貼上可辨識病人身分的資料。
