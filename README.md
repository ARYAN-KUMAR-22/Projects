# Saathi

A bilingual (English/Hindi) web app that helps young adults build social confidence. It screens for social nervousness, communication difficulty, general anxiety and low mood, then guides users through an 8-week programme based on cognitive behavioural therapy (CBT).

> Saathi is a self-help and research tool. It is not a diagnostic or treatment device. Crisis line in India: Tele-MANAS **14416** / 1-800-891-4416 (free, 24/7).

## Features

| Area | What it does | Technique |
| --- | --- | --- |
| Consent and onboarding | Plain-language consent in English and Hindi, participant code | Research ethics |
| Check-in | Social and communication profiles, GAD-7, PHQ-9, automatic scoring | Validated screening |
| Results | Score bars, plain explanations, personalised focus weeks, support advice | Psychoeducation |
| Safety | PHQ-9 item 9 > 0, PHQ-9 ≥ 20 or GAD-7 ≥ 15 opens a helpline page and logs a risk flag | Risk protocol |
| Programme | 8 weeks × 7 daily steps, lessons, before/after nervousness ratings | CBT |
| Breathing timer | In 4 s, out 7 s, chosen number of rounds | Applied relaxation |
| Thought record | Situation, thought, evidence, balanced thought, belief before/after | Cognitive restructuring |
| Prediction vs. result | Feared outcome, likelihood, what really happened | Behavioural experiments |
| Fear ladder | Situations rated 0–100, logged tries | Graded exposure |
| Speaking coach | Live words per minute and filler words (Web Speech API), or timed passage reading | Speech pacing |
| Eye-contact trainer | Look/glance-away rhythm with optional camera preview (never recorded) | Exposure, dropping safety behaviours |
| Daily diary | Mood, nervousness, sleep, exercise | Self-monitoring |
| Progress | Score trends, diary trends, speaking history | Outcome tracking |
| Settings | Language, account, CSV/JSON export (code only), leave study and delete all data | Data rights |
| Account and sync | Email sign-in, offline-first sync to Supabase, status badge, works offline | Data safety |
| Feedback | System Usability Scale at week 6 | Usability measurement |
| Research dashboard | Participant counts, score change, engagement, open risk flags, CSV export (researchers only, codes only) | Pilot study |
| Safety alerts | Edge Function emails the clinical advisor about a new risk flag (with consent) | Risk protocol |
| Installable | Progressive web app: add to home screen, opens offline | Engagement |

## Run it

```bash
npm install
cp .env.example .env.local   # add your Supabase URL and publishable key (optional)
npm run dev                  # http://localhost:5173
npm test                     # unit tests: scoring, risk rules, speech maths, sync engine
npm run test:db              # database security + sync integration (needs a local PostgreSQL, see tests/db/run.sh)
npm run build                # static site in dist/
```

Without `.env.local` the app runs in local mode: no account, data stays on the device. With it, users sign in and their data syncs to Supabase. **Setup guide: [docs/supabase-setup.md](docs/supabase-setup.md).**

The speaking coach needs Chrome or Edge for live speech recognition; other browsers fall back to passage mode. Camera and microphone need `https://` or `localhost`.

## Project structure

```
src/
  data/instruments.ts   questionnaires (GAD-7, PHQ-9 public domain; profiles project-made)
  data/programme.ts     8-week programme content, each task tagged with its technique
  lib/scoring.ts        published cut-offs, risk rule, focus weeks (+ tests)
  lib/speech.ts         words per minute, filler counting (+ tests)
  lib/store.tsx         app state, saved on the device, upgrade of older saved data
  lib/sync.ts           offline-first sync engine: diff against last confirmed server state (+ tests)
  lib/cloud.tsx         Supabase auth session, background sync, sign out, withdrawal
  lib/supabase.ts       Supabase client and adapter
  lib/i18n.ts           English/Hindi interface text
  pages/                Today, Check-in, Results, Programme, Tools, Progress, Settings, Safety,
                        Account, Feedback (SUS), Research dashboard
  tools/                Breathing, Diary, ThoughtRecord, PredictionLog, FearLadder, SpeakingCoach, EyeContact
supabase/
  config.jsonc          Supabase CLI config (local development)
  migrations/           database schema, row-level security, research functions
  functions/risk-alert/ Edge Function that emails the advisor (+ Deno tests)
tests/db/               SQL security tests and Supabase stand-in for plain PostgreSQL
.github/workflows/      CI (all tests) and GitHub Pages deployment
docs/                   requirements, ethics application, consent form
```

## Data and privacy

- The app always saves to the device first, then uploads changes to Supabase about a second later, or when the connection returns.
- Every table has row-level security: participants reach only their own rows; risk flags cannot be edited or deleted by participants.
- Researchers use server functions that check their role and return participant codes only, never emails or notes.
- Signing out clears the device; leaving the study deletes all of the participant's rows.
- Audio and video are processed in the browser and never uploaded.

## Before the pilot

1. Ethics committee approval (`docs/ethics-application.md`).
2. Licences for any copyrighted questionnaire (Mini-SPIN, SPIN, LSAS) or use free alternatives.
3. Official Hindi versions of GAD-7 and PHQ-9 from their publishers; Hindi programme content reviewed by a native speaker and the clinical advisor.
4. Clinical advisor review of all programme text and the safety protocol.
5. Supabase project set up as in `docs/supabase-setup.md`, including your own SMTP sender and the advisor alert.
