# Operations, quotas, AI review, and link maintenance

Read this reference before any production deployment or cohort larger than a small classroom test.

## 1. Capacity and quota plan

Quotas are account-specific and can change. Verify the current official pages during deployment:

- Apps Script quotas: https://developers.google.com/apps-script/guides/services/quotas
- Gmail consumer sending limits: https://support.google.com/mail/answer/22839
- Gemini API pricing: https://ai.google.dev/gemini-api/docs/pricing

Current Apps Script planning snapshot as of 2026-07-19:

| Limit | Consumer account | Google Workspace |
| --- | ---: | ---: |
| Email recipients through Apps Script | 100/day | 1,500/day |
| Script runtime | 6 minutes/execution | 6 minutes/execution |
| Simultaneous executions | 30/user | 30/user |
| Installable triggers | 20/user/script | 20/user/script |

Consumer Gmail's web-interface limit of about 500 messages per day is separate. For a GAS workflow, plan against the lowest applicable Gmail and Apps Script limit.

Before production, record:

```text
expected_responses_per_day
peak_responses_per_minute
emails_per_response
ai_calls_per_response
max_input_tokens_per_call
max_output_tokens_per_call
max_retries
daily_ai_call_budget
monthly_cost_budget
```

Use `MailApp.getRemainingDailyQuota()` immediately before sending. If capacity is insufficient, set the queue item to `PENDING_QUOTA`; do not discard the form response.

Keep `onFormSubmit` short. For larger or bursty cohorts, make it validate, score, and enqueue. Use a time-driven worker to process AI and Gmail in bounded batches. Stop the worker before the six-minute execution limit, persist its cursor, and continue on the next run.

Use exponential backoff only for transient rate or service errors. Cap attempts and move exhausted items to `DEAD_LETTER`. Do not retry invalid email addresses or validation failures.

## 2. AI factuality and cost control

Keep scoring deterministic. Let AI transform approved facts into prose, not decide the underlying score or invent facts.

Pass an evidence object such as:

```json
{
  "score": {"correct": 2, "total": 3},
  "strengths": [{"id": "S1", "concept": "觸發程序"}],
  "gaps": [{"id": "G1", "concept": "預填連結"}],
  "mastery": 3,
  "reflection": "..."
}
```

Require structured output containing `strength_evidence_ids`, `gap_evidence_ids`, `next_action`, and `message`. Reject unknown ids, score changes, unsupported claims, excessive length, or unsafe content. Use rule-based feedback after rejection.

Add these review states to `FeedbackLog`:

```text
ai_validation_status, reviewer_status, prompt_version,
model_name, input_tokens, output_tokens, estimated_cost
```

For ordinary low-risk feedback, manually review a sample at launch and on every prompt or model change. For any consequential use, require review before email. Never claim hallucinations are eliminated; the control objective is to detect unsupported output and fall back safely.

Set hard daily calls, token bounds, retry limits, and monthly cost ceilings. Pricing changes by model and time, so store the pricing date and calculation assumptions instead of hard-coding a permanent price into the Skill.

## 3. Form, prefill, and QR maintenance

Store the following in `SessionLinks`:

```text
session_key, session_label, form_id, session_item_id, session_value,
config_version, generated_at, prefilled_url, url_hash, status
```

Use `ACTIVE`, `STALE`, `SUPERSEDED`, and `ERROR` statuses.

Regenerate links when any of these change:

- the Form is recreated;
- the session selector item is replaced;
- a session label or selector value changes;
- section routing changes;
- the configuration version changes in a way that affects routing.

Question wording changes inside the same section may not invalidate the prefilled selector URL, but routing must still be revalidated.

Provide these maintenance operations or equivalents:

- `syncFromConfig()` compares live Form structure with the versioned config;
- `rebuildSessionLinks()` regenerates stale URLs from live Form items;
- `validateDeployment()` checks form id, selector item, choices, routing, URLs, and QR references;
- `publishVersion()` marks the verified version active only after checks pass.

Update link rows atomically. Because the QR formula points to the URL cell, the sheet image updates automatically. Printed, exported, or previously distributed QR codes do not update: include a visible version label and redistribute them after a URL change.

For structural changes, prefer a new versioned Form and controlled cutover. Keep the old Form and links available until the new version has passed a real submission test.
