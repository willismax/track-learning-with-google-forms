# track-learning-with-google-forms

這是一個給 Codex 使用的教學 Skill。它會把資料夾中的課程講義、活動流程或訓練資料，整理成可供外部學員填寫的多次學習追蹤系統。

```text
課程資料 → Google 表單 → 同一份回應試算表
→ 跨次學習軌跡 → AI／規則式回饋 → Gmail
```

## 可以完成什麼

- 建立任意場次的共用 Google 表單與分流題組。
- 將所有回應集中到同一份試算表。
- 產生預填網址、QR Code 與跨次學習軌跡。
- 支援 Gemini API、Google Sheets `=AI()` 與規則式回饋。
- 使用安裝型觸發程序寄送 Gmail，並處理防重複、配額與失敗佇列。
- 版本化表單、預填連結與 QR Code，降低課程臨時異動造成的錯誤。

## 適合與不適合的情境

適合多日課程、工作坊、新人訓練、產品導入、實習及低風險階段性檢核。不適合直接作為高風險考試、升遷、醫療、法律或懲處決策的唯一依據。完整評估見 [EVALUATION.md](EVALUATION.md)。

## 安裝與呼叫

```powershell
git clone https://github.com/willismax/track-learning-with-google-forms.git "$env:USERPROFILE\.codex\skills\track-learning-with-google-forms"
```

```text
使用 $track-learning-with-google-forms，讀取目前資料夾中的課程資料，建立可供外部學員填寫的多次學習追蹤系統。請完成分流、預填連結、QR Code、學習軌跡、AI 回饋與 Gmail；能直接建立 Google Workspace 檔案就建立並驗證，否則產生可部署的 GAS。
```

## 正式部署前要處理的三件事

### 配額與容量

Apps Script 寄件配額不等同 Gmail 網頁配額。依 2026-07-19 官方資料，Apps Script 每日收件者配額為一般帳號 100 人、Google Workspace 1,500 人，單次執行上限為 6 分鐘；這些數值可能調整，部署時必須重新查證。

系統應先查 `MailApp.getRemainingDailyQuota()`，不足時將工作排入佇列，而不是遺失回應。大量或集中送出時，應讓 `onFormSubmit` 只負責寫入佇列，再由限時批次工作處理 AI 與寄信。

### AI 幻覺與成本

小測驗計分必須由規則處理。AI 只能把已核准的分數、概念與反思整理成文字，並用 evidence id 驗證引用。產出包含未知證據、改動分數或無根據判斷時，直接改用規則式回饋。

正式環境必須設定每日呼叫、輸入與輸出權杖、重試次數及每月費用上限，並記錄模型、提示版本、權杖與估計成本。價格依模型與時間變動，請查閱 [Gemini API pricing](https://ai.google.dev/gemini-api/docs/pricing)。

### 預填連結與 QR Code 維護

表單、場次選項、分流或設定版本異動時，先將相關網址標成 `STALE`，重新產生並驗證後才改為 `ACTIVE`。試算表中的 QR 公式會跟著網址更新，但印出或已發送的 QR Code 不會，因此需要版本標籤與重新發布流程。

詳細操作見 [operations.md](references/operations.md)。

## AI 回饋模式

| 模式 | 用途 | 是否可自動寄信 |
| --- | --- | --- |
| `GEMINI_API` | API 自動產生並驗證回饋 | 可以，須設定金鑰與預算 |
| `SHEETS_AI` | 由教師以 `=AI()` 生成及審閱 | 不應依賴它立即寄信 |
| `RULE_BASED` | 依分數、概念與反思產生回饋 | 可以，不需外部 AI |

預設採 `RULE_BASED`、測試模式及停用真實收件者寄信。切換正式環境前，請完成 [SECURITY.md](SECURITY.md) 與 [operations.md](references/operations.md) 的檢查。

## 驗證

```powershell
python scripts/validate_skill.py
node --check assets/course-config.example.js
```

這些檢查只能驗證 Skill 結構與範例語法。Google 權限、表單分流、觸發程序、Gmail、Gemini API、配額與 QR Code 仍須使用實際帳號測試。

## 授權

[MIT License](LICENSE)。部署者仍須遵守 Google Workspace、Gmail、Gemini API、教育機構與所在地的資料保護規範。
