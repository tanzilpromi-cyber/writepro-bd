# AI in WRITEPRO BD: what is free, and what is not

You asked for "a free API that will serve for 4–5 years". Here is the honest position.

## There is no AI API that is guaranteed free for 4–5 years

- **Free tiers change.** Every AI provider's free tier can change or end at any time: limits, model and terms. No provider promises free access for years, and I cannot add one to the app and claim it will last.
- **A key in the app would be stolen.** Putting any API key, free or paid, in the website's code means anyone can copy it and use it. That is why the app has no key built in (a test checks this).

## What already works today at no cost to you

**The claude.ai version of the app** (the artifact link) uses Claude through each learner's own claude.ai account:

- **Cost:** you pay nothing, and there is no key to manage.
- **Limits:** each learner's usage counts against their own claude.ai plan's limits. A free claude.ai account has lower limits.
- **Fallback:** this works as long as the artifact feature is offered. If AI is unavailable, the app falls back to its rule-based checker, clearly labelled, and to self-marking against the rubric and the benchmark answers.

This is the closest thing to "free AI for years": it costs you nothing, and it depends only on claude.ai continuing to offer artifacts.

## For the stand-alone website, there are three options

1. **Point learners to the claude.ai version for AI feedback** (no cost). The website keeps all non-AI features.
2. **Run the WRITEPRO server proxy (`server/ai-proxy.mjs`)** with your own Anthropic API key on any Node host.
   - You pay per use.
   - The proxy has a per-learner hourly limit and a daily cap (`AI_DAILY_CAP`), so your spending has a ceiling.
   - See Anthropic's pricing page for current prices. I have not quoted prices because they change.
3. **Learners enter their own API key** in Settings. It is stored only in their browser, and each pays for their own use.

## What the app does without any AI

The following work without AI:
- all lessons and exercises with answer keys;
- the 365-day plan;
- vocabulary;
- reading;
- the sentence lab;
- mock exams, with self-marking against benchmark answers;
- the progress reports;
- the rule-based error check.

Without AI, only the scoring of free writing and the AI-written explanations are missing. The app says so wherever that applies.
