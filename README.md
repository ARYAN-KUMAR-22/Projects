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
| Settings | Language, CSV/JSON export (code only, no name), delete all data | Data rights |

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests for scoring, risk rules and speech maths
npm run build      # static site in dist/
```

The speaking coach needs Chrome or Edge for live speech recognition; other browsers fall back to passage mode. Camera and microphone need `https://` or `localhost`.

## Project structure

```
src/
  data/instruments.ts   questionnaires (GAD-7, PHQ-9 public domain; profiles project-made)
  data/programme.ts     8-week programme content, each task tagged with its technique
  lib/scoring.ts        published cut-offs, risk rule, focus weeks (+ tests)
  lib/speech.ts         words per minute, filler counting (+ tests)
  lib/store.tsx         state, local storage backend, Backend interface for Supabase
  lib/i18n.ts           English/Hindi interface text
  pages/                Today, Check-in, Results, Programme, Tools, Progress, Settings, Safety
  tools/                Breathing, Diary, ThoughtRecord, PredictionLog, FearLadder, SpeakingCoach, EyeContact
supabase/schema.sql     pilot database with row-level security and anonymised research views
docs/                   requirements, ethics application, consent form
```

## Data and privacy

- This build stores everything in the browser's local storage on the user's device.
- For the pilot, implement the `Backend` interface in `src/lib/store.tsx` against Supabase using `supabase/schema.sql`. Researchers read only the anonymised views.
- Audio and video are processed in the browser and never uploaded.

## Before the pilot

1. Ethics committee approval (`docs/ethics-application.md`).
2. Licences for any copyrighted questionnaire (Mini-SPIN, SPIN, LSAS) or use free alternatives.
3. Official Hindi versions of GAD-7 and PHQ-9 from their publishers; Hindi programme content reviewed by a native speaker and the clinical advisor.
4. Clinical advisor review of all programme text and the safety protocol.
5. Supabase backend, advisor alert function, reminder emails.
