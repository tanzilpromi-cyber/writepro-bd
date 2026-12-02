# WRITEPRO BD

An English writing coach for Bangladeshi candidates preparing for the **BCS**, **bank recruitment** and **IBA MBA** examinations. Explanations are in English, with Bangla support throughout.

## What it includes

- **A 365-day programme** in eight phases: foundations → sentences → paragraphs → reading → composition → exam pathway → final preparation.
  - Daily sessions can last 30, 45, 60 or 90 minutes.
  - Monthly proficiency exams decide the learner's level.
- **116 lessons** with English and Bangla explanations, examples, common mistakes and answer-keyed practice.
- **The AI writing coach** marks writing against 15 criteria. It adds an 8-step revision loop: weaknesses, hints, rewrite, comparison, a new exercise and spaced review.
- **Without AI,** a rule-based checker reports only the errors it can detect, clearly labelled.
- **Exam simulators:** 12 timed practice papers (three full BCS sittings, three Bank, three IBA) and 13 timed drills, with exam-specific rubrics. Each writing task has a middle-band benchmark answer and a model answer.
- **Practice banks:**
  - 504 vocabulary words with four knowledge levels;
  - 40 critical-reading passages;
  - 300 sentence-lab exercises;
  - 40 Bangla→English and 15 English→Bangla passages with model translations;
  - 11 précis passages;
  - a 95-item common-errors bank.
- **Progress tracking:**
  - growth from the placement test, compared only between results measured the same way;
  - weakness trends;
  - 48 benchmark scripts (8 task types × 6 levels);
  - a printable learner report;
  - export and import of progress.
- **Device sync without a login:** phone and computer share one progress record through a private file in your own GitHub repository. See `docs/DEVICE_SYNC.md`.
- **Accessibility and offline use:** WCAG 2.1 A/AA audited, installable as an app (PWA), works offline.

All passages, questions and model answers are original practice material, not past examination questions. The benchmark scripts and model answers are labelled as written by the course author and not yet reviewed by a teacher.

## Run it

```bash
npm install
npm run dev        # development server
npm run build      # production build in dist/
```

- **One self-contained file:** `SINGLE=1 npx vite build --outDir dist-single`.
- **Deploy:** upload `dist/` to any static host (Netlify, Cloudflare Pages, GitHub Pages). `public/_headers` sets the security headers on Netlify and Cloudflare.

## AI feedback

- **Inside claude.ai,** the app uses the viewer's own claude.ai account.
- **On your own website,** AI is off unless you add it, in one of two ways:
  - run `server/ai-proxy.mjs` with your Anthropic API key and build with `VITE_AI_PROXY_URL`;
  - let learners enter their own key in Settings.

No key is ever built into the frontend. See `docs/AI_ACCESS.md`.

## Tests

```bash
npm test           # unit and content tests
npm run audit      # content audit
npm run e2e        # browser suites (Playwright + Chromium), including accessibility
```

## Documentation

- `docs/M1_AUDIT_AND_PLAN.md` — the audit and the milestone plan.
- `docs/M*_COMPLETION_REPORT.md` — what each milestone changed, how it was tested, and its limitations.
- `docs/PRACTICE_PACK_1.md`, `docs/POST_M10_IMPROVEMENTS.md`, `docs/AI_ACCESS.md`.
- `docs/resources/` — the coverage report for the reference textbook. It records page references only; no copyrighted content is included.
