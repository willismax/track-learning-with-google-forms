# track-learning-with-google-forms

這是一個給 Codex 使用的教學 Skill。它會把資料夾中的課程講義、活動流程或訓練資料，整理成可供外部學員填寫的多次學習追蹤系統。

```text
課程資料 → Google 表單 → 同一份回應試算表
→ 跨次學習軌跡 → AI／規則式回饋 → Gmail
```

## 可以完成什麼

- 依資料夾中的課程內容建立任意場次的共用 Google 表單。
- 依日別或場次分流，只顯示當次測驗與回饋題。
- 將所有場次回應集中到同一份 Google 試算表。
- 產生每個場次的預填網址與 QR Code。
- 追蹤完成場次、得分率、穩定強項與優先補強概念。
- 支援 Gemini API 自動回饋、Google Sheets `=AI()` 教師審閱，以及規則式備援。
- 使用安裝型觸發程序寄送 Gmail，並記錄處理與寄信狀態。
- 無法直接操作 Google Workspace 時，改為產生可部署的 GAS，且不會假稱已完成部署。

## 適合的情境

- 多日課程、工作坊、研習營與證照培訓。
- 新人訓練、產品導入與客戶教育。
- 實習、現場訓練與階段性能力檢核。
- 需要「填答後立即收到學習建議」的低風險教學活動。

它不適合直接作為高風險考試、升遷、醫療、法律、懲處或其他重大決策的唯一依據。完整評估見 [EVALUATION.md](EVALUATION.md)。

## 安裝

將這個儲存庫複製到 Codex 技能目錄：

```powershell
git clone https://github.com/willismax/track-learning-with-google-forms.git "$env:USERPROFILE\.codex\skills\track-learning-with-google-forms"
```

重新開啟 Codex 任務後即可呼叫：

```text
使用 $track-learning-with-google-forms，讀取目前資料夾中的課程資料，建立一套可供外部學員填寫的多次學習追蹤系統。請完成表單分流、預填連結、QR Code、學習軌跡、AI 回饋與 Gmail；能直接建立 Google Workspace 檔案就建立並驗證，否則產生可部署的 GAS。
```

## AI 回饋模式

| 模式 | 用途 | 是否可自動寄信 |
| --- | --- | --- |
| `GEMINI_API` | 透過伺服器端 API 自動產生回饋 | 可以，須安全設定 API Key |
| `SHEETS_AI` | 在試算表中以 `=AI()` 供教師生成及審閱 | 不應依賴它立即寄信 |
| `RULE_BASED` | 依分數、概念標籤與反思產生規則式回饋 | 可以，不需外部 AI |

預設採 `RULE_BASED`、測試模式及停用真實收件者寄信。切換正式環境前，請先完成 [SECURITY.md](SECURITY.md) 的檢查。

## Skill 結構

```text
SKILL.md
agents/openai.yaml
assets/course-config.example.js
references/system-contract.md
```

Skill 的課程內容可變；表單分流、追蹤資料、回饋流程、寄信防重複與驗證條件則維持固定。

## 驗證

```powershell
python scripts/validate_skill.py
node --check assets/course-config.example.js
```

這些檢查只能驗證 Skill 結構與範例語法。Google 表單權限、觸發程序、Gmail、Gemini API、外部填答與 QR Code 仍須在實際 Google 帳號中測試。

## 授權

[MIT License](LICENSE)。部署者仍須遵守 Google Workspace、Gmail、Gemini API、教育機構與所在地的資料保護規範。
