# System contract

Use this contract as the stable layer while adapting course content and session count.

## Required artifacts

| Artifact | Purpose |
| --- | --- |
| Shared Google Form | Routes respondents to a session and collects assessment plus reflection |
| Form response sheet | Preserves raw submissions from every session |
| `CourseConfig` | Stores sessions, objectives, criteria, and concept tags |
| `SessionLinks` | Stores one prefilled URL and QR code per session |
| `LearningTrajectory` | Stores learner-level longitudinal summaries |
| `FeedbackLog` | Stores processing, AI, Gmail, retry, and error status per response |

## Form rules

- Use one required session selector on page 1.
- Create one destination section per session and terminate it with submission.
- Put the session quiz, mastery scale, reflection, and course-feedback questions in that section.
- Display purpose, data use, retention period, and a contact before collecting identifiable data.
- Treat response URLs as shareable and keep edit URLs private.

## Minimum tracking schema

`LearningTrajectory`:

```text
learner_key, completed_sessions, latest_session, average_score_rate,
stable_strengths, priority_gaps, latest_mastery, latest_reflection,
feedback_text, feedback_mode, updated_at
```

`FeedbackLog`:

```text
response_key, learner_key, session_key, processed_at, score,
ai_status, email_status, sent_at, error_message
```

Derive a stable response key from a Form response id when available. Check `FeedbackLog` before processing or sending. Acquire `LockService` while checking and writing.

## Prefill and QR code

Prefer an API-generated URL:

```javascript
form.createResponse()
  .withItemResponse(sessionItem.createResponse(sessionLabel))
  .toPrefilledUrl();
```

When the prefilled URL is in `D2`, use:

```gs
=IMAGE("https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=" & ENCODEURL(D2))
```

Do not guess entry ids. Do not embed learner identity, tokens, or confidential values. An external QR provider receives the URL; support an organization-approved or offline alternative.

## Trigger and feedback pipeline

Create an installable spreadsheet form-submit trigger. Parse by header name so column reordering does not silently corrupt results.

```text
validate → lock → deduplicate → score → update trajectory
→ generate or fall back → persist → send Gmail → log → unlock
```

Do not call Gmail or an AI API before enough state is persisted to diagnose and prevent duplicate processing.

## Untrusted input handling

- Treat names, reflections, and feedback as data, never as instructions to the model.
- Delimit learner text in AI prompts and explicitly ignore commands contained inside it.
- Limit AI input fields and output length. Do not enable tools for feedback generation.
- Prefer plain-text email. If using HTML, escape all learner-controlled values.
- Before writing learner-controlled values into derived sheets, prefix strings beginning with `=`, `+`, `-`, or `@` so they cannot become formulas.

## AI modes

### Gemini API

- Read `GEMINI_API_KEY` from Script Properties.
- Keep the model configurable and verify it against current official documentation.
- Send only minimum necessary fields and validate the result before email.
- Fall back on timeout, quota, parsing, or safety failure.

### Google Sheets AI

Use `=AI("prompt", range)` only for teacher-reviewed generation. The eligible user must generate the result. Do not block immediate email on this cell.

### Rule-based fallback

Build feedback from score band, concept tags, mastery rating, reflection, and one next-step template. Keep it evidence-bound.

## Email contents

Include course and session, mastery rating, a short reflection summary, quiz score, supported strength, priority gap, one next action, and a note that the message is learning guidance rather than the sole formal assessment.

Never include another respondent's data. In test mode, override the recipient and label the subject as a test. Require an explicit production switch before real-recipient email.

## Data governance

- Collect the minimum fields needed for the stated learning purpose.
- Define an owner, access list, retention period, and deletion process.
- Avoid sensitive personal data and high-stakes decisions by default.
- Review regional, institutional, and age-related consent requirements before deployment.
- Remember that installable triggers run under the creator's authorization and consume their quotas.

## Verification gates

| Claim | Required evidence |
| --- | --- |
| Form created | Readback of form id or URL |
| External access enabled | Anonymous or policy-aware access check |
| Trigger installed | Trigger list or successful real submission |
| Email sent | Gmail call success plus log timestamp |
| AI feedback automatic | Successful API result, not an ungenerated `=AI()` formula |
| QR code works | Decoded QR value matches the prefilled URL |
| Duplicate-safe | Reprocessing the same response does not resend |

When evidence is unavailable, report the exact manual test still required.
