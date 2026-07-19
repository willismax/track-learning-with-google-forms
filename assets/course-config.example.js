const COURSE_CONFIG = {
  courseTitle: 'AI Agent 與自動化四日課程',
  configVersion: '2026.07.19-1',
  locale: 'zh-TW',
  timezone: 'Asia/Taipei',
  feedbackMode: 'RULE_BASED', // GEMINI_API | SHEETS_AI | RULE_BASED
  testMode: true,
  sendEmailToRealRespondents: false,
  testRecipient: '',
  allowExternalRespondents: false,
  retentionDays: 90,
  linksSheetName: 'SessionLinks',
  qrProvider: 'EXTERNAL_QRSERVER', // EXTERNAL_QRSERVER | ORGANIZATION_APPROVED | OFFLINE
  quotaPlan: {
    expectedResponsesPerDay: 30,
    peakResponsesPerMinute: 5,
    emailsPerResponse: 1,
    workerDeadlineSeconds: 270,
    maxRetries: 3,
  },
  aiBudget: {
    maxCallsPerDay: 50,
    maxInputTokensPerCall: 1200,
    maxOutputTokensPerCall: 300,
    monthlyBudgetUsd: 5,
    pricingCheckedOn: '',
  },
  privacyNotice: '本表單用於課程學習追蹤與個人化回饋。請依主辦單位政策補上資料保留期間、聯絡窗口與刪除方式。',
  sessions: [
    {
      key: 'day-1', label: '第 1 天', topic: 'AI Agent 與任務拆解',
      objective: '能將需求整理為具體產出、限制與驗收條件。',
      quiz: [{
        prompt: '哪一項最能讓 Agent 任務可驗證？',
        choices: ['只寫一個動詞', '定義產出與驗收條件', '讓模型自行決定'],
        correctIndex: 1, points: 1, concept: '任務驗收',
      }],
    },
    {
      key: 'day-2', label: '第 2 天', topic: 'Skill、工具與權限',
      objective: '能選擇適合的工具並採最小必要權限。',
      quiz: [{
        prompt: '最小必要權限的做法是？',
        choices: ['要求所有雲端硬碟權限', '只要求任務需要的權限', '共用帳號密碼'],
        correctIndex: 1, points: 1, concept: '最小權限',
      }],
    },
    {
      key: 'day-3', label: '第 3 天', topic: '工作流與資料追蹤',
      objective: '能串連表單、試算表、觸發程序與回饋。',
      quiz: [{
        prompt: '表單送出後自動寄信，應使用哪一種觸發程序？',
        choices: ['安裝型表單送出觸發程序', '簡易 onOpen', 'QR Code'],
        correctIndex: 0, points: 1, concept: '觸發程序',
      }],
    },
    {
      key: 'day-4', label: '第 4 天', topic: '評量、除錯與持續改善',
      objective: '能依證據檢查輸出並規劃下一次改善。',
      quiz: [{
        prompt: '哪一項最符合持續改善？',
        choices: ['每次從零開始', '調整一個可觀察步驟後重新測試', '忽略失敗紀錄'],
        correctIndex: 1, points: 1, concept: '迭代改善',
      }],
    },
  ],
};
