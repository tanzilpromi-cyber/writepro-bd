# M10 — Security, Accessibility, Validation and Final Testing: Completion Report

## Summary

| Plan requirement | Before M10 | After M10 |
|---|---|---|
| **Accessibility audit and fixes** (keyboard, focus, contrast, screen-reader labels, reduced motion) | Never audited by a tool | **Automated WCAG 2.1 A/AA audit (axe-core)** of 24 pages, light and dark, at 390 px and 1280 px. It found 35 failing page checks. After the fixes, **0 violations of any severity** remain |
| **Security review of the AI proxy** | Origin check, rate limits and size limit (M7) | Fixed: rate limits could be dodged by forging a header. Added a JSON-only rule, a byte-based size cap, timeouts, no-store and nosniff headers, and memory pruning |
| **Security of the app** | API key excluded from exports (M1-R) | Imports are **type-checked and cannot pollute objects**. Tests now check for unsafe HTML or code evaluation and for built-in secrets. The website has **security headers including a Content Security Policy** |
| **Extended evaluation set** | Correct, learner-error, meaning and inflated-vocabulary samples (M2) | Added **20 British/American spelling pairs, 22 style variants and 6 ambiguous sentences**. These exposed **three false positives, all fixed** |
| **Final regression and report** | — | **116 unit/content tests** and **15 browser suites** all pass |

## Accessibility

**Audit:** `tests/e2e/a11y.cjs`. It runs axe-core 4.10.2 (WCAG 2.0/2.1, levels A and AA) on 24 pages, with reduced motion requested. It fails on any serious or critical violation.

**Found and fixed:**

| Problem | Where | Fix |
|---|---|---|
| **"Faint" text below 4.5:1 contrast** | Hints, captions and footers on every page, in both themes. Light was 2.98:1 and dark 4.09:1 | Light faint `140 150 168` → `100 110 128` (5.1:1). Dark faint `112 124 147` → `138 149 170` (5.7:1) |
| **Green and amber status text on tinted backgrounds** | 4.33:1 and 3.42:1 | Light good `21 128 82` → `16 112 70` (5.3:1). Light warn `180 110 10` → `150 88 0` (4.9:1) |
| **Counters dimmed with opacity** | Sentence Lab operation chips | Opacity removed |
| **A link distinguished only by colour** | Writing studio text | The link is now underlined |
| **A scrollable table unreachable by keyboard** | Learner report | It can now take keyboard focus, with a label |
| **No skip link** | Every page | **"Skip to content"** is now the first Tab stop. It moves focus to the main content without changing the page address |

**Keyboard and motion checks:**

- Visible focus was already provided by a global `:focus-visible` outline. The audit now confirms it by keyboard.
- Reduced motion was already respected. The audit confirms that animations are off when requested.

## Security

### AI proxy (`server/ai-proxy.mjs`)

- **Forged IP addresses.** The per-IP limit used `X-Forwarded-For`, which any client can set, so the limit could be dodged. That header is now used only with `TRUST_PROXY=1`, which means behind a reverse proxy you control. Otherwise the limit uses the socket address.
- **Request checks:**
  - JSON only (other content types get 415);
  - a byte-based size cap, with the connection cut off when it is exceeded (413).
- **Timeouts:** 120 s for the AI call, 150 s per request and 20 s for headers. This stops slow requests from holding connections open.
- **Response headers:** `Cache-Control: no-store` and `X-Content-Type-Options: nosniff`.
- **Memory:** old rate-limit entries are pruned every 10 minutes.
- **Unchanged:** the key stays only on the server, only the site's origin is allowed, the per-IP and daily caps remain, and prompts are never logged.

### App

- **Imports:** every top-level field of an imported progress file must have the same kind of value as the default. Damaged fields are reset rather than crashing the app.
  - `__proto__`, `constructor` and `prototype` keys are ignored.
  - Any API key in the file is ignored, and the device keeps its own.
- **New tests:**
  - exports never contain the key;
  - imports cannot inject a key or pollute objects;
  - no `dangerouslySetInnerHTML`, `innerHTML =`, `eval` or `new Function` in the source;
  - no Anthropic-style key in the source.
- **Website security headers** (`public/_headers`, read by Netlify and Cloudflare Pages):
  - a Content Security Policy: scripts from the site only, no plugins, no framing, fonts only from Google Fonts;
  - `nosniff`, a referrer policy, and a permissions policy that turns off the camera, microphone and location.
  - The built app was loaded under this policy with **no violations**.

## Extended evaluation set (`src/data/evalSet.ts`)

All of these samples are correct English and must produce no errors.

| Set | Samples | Result before fixes |
|---|---|---|
| British / American spellings (organise/organize, colour/color, programme/program, licence/license, …) | 20 | 0 false positives |
| Less common but correct styles (inversion, cleft sentences, singular *they*, "data is/are", sentences starting with *And*/*But*, the subjunctive, …) | 22 | **3 false positives** |
| Ambiguous but grammatical sentences | 6 | 0 false positives |

**The three false positives, now fixed:**

1. **"…it is not, however, unrealistic."** This was flagged as a run-on. A connective inside one clause, or followed by a subordinate clause ("…are limited, however, because…"), is no longer treated as a comma splice.
2. **"The effect of these policies on children depends…"** This was flagged as an agreement error. A plural noun straight after a preposition is the object, not the subject.
3. **"The number of students has fallen."** This was an agreement error flagged for the same reason.

Fixes 2 and 3 also clear the false positives recorded in M6 and M9. Recall on the held-out learner-error set is unchanged at **80% (16/20)**.

## Testing

- **New tests:**
  - **`tests/security.test.ts`:** 6 tests;
  - **`tests/eval.test.ts`:** 3 new tests;
  - **`tests/e2e/a11y.cjs`:** the accessibility audit;
  - **`tests/e2e/coach.cjs`:** 3 new proxy checks (415, response headers, 413).
- **Totals:**
  - 116 unit/content tests pass;
  - the audit shows 0 issues;
  - **15 browser suites** all pass;
  - `tsc` and `eslint` are clean.

## Honest limitations

- **Automated audits are not enough.** axe-core finds roughly a third to a half of accessibility problems. It cannot judge reading order, whether labels make sense, or how the app works with a real screen reader (TalkBack, NVDA, VoiceOver). A manual test with a screen reader user is still needed.
- **Only initial page states were audited.** States after interaction (open results, dialogs, a running exam) were not.
- **The proxy has never been deployed.** It has not been load-tested or penetration-tested. Its rate limits are held in memory: they reset on restart and are not shared across several server instances.
- **The security policy is a starting point.** It allows `connect-src https:` so that the AI works. Tighten it to your proxy's exact address when you deploy. It applies only on hosts that read `_headers`.
- **The rule engine still misses many errors.** Recall is 80% on the held-out set of simple learner errors, and much lower on longer writing, as the M8/M9 benchmarks showed. The new rule fixes are heuristics, and other false positives are certainly possible.
- **No human review and no pilot yet** (decisions D3 and the plan's section 8). Software tests show that the app works as designed. They do not show that learners' writing improves.
