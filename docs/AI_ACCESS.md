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

## Free option for the website: a Google Gemini API key

Google offers a free tier for its Gemini API. The app can use your own Gemini key on the website and the installed app:

1. **Get a key:** go to **aistudio.google.com/apikey**, sign in with Google, then **Create API key**.
2. **Save it:** in WritePro BD, go to **Settings → AI evaluation → Free option: use a Google Gemini API key**, paste the key and press **Save and test**. The app checks the key and picks a fast Gemini model.
3. **Repeat on your other device.** The key is not synced.

**Safety:**
- **The key stays out of everything you share.** It is stored only in that browser: never in the app's code, exports or the GitHub progress file. Never paste it into a chat or anywhere public; if you do, delete it in Google AI Studio and create a new one.
- **Restricting it is optional but useful.** In Google Cloud Console (APIs & Services → Credentials → your key), you can allow only your website's address, for example `https://tanzilpromi-cyber.github.io/*`, so others cannot use it.

**Limits:**
- **The free tier has rate and daily limits.** When a limit is reached, the app says so and falls back to its rule-based checker.
- **Free terms can change.** Google can change the free tier at any time; this is not a guarantee of free AI for years.
- **Gemini's marking has not been calibrated for this course.** The prompts were written for the course's rubric. Use **Settings → Check the AI's accuracy** to see how well it agrees with the course's samples.

## For the stand-alone website, there are three other options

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
