# Software Requirements Specification: Saathi

Version 1.0 · December 2026 · Based on IEEE 830 structure

## 1. Introduction

### 1.1 Purpose
This document specifies the requirements for Saathi, a web app that screens young adults for social anxiety, communication difficulty, general anxiety and low mood, and delivers an 8-week CBT-based self-help programme. It is written for the project team, supervisor, clinical advisor and ethics committee.

### 1.2 Scope
Saathi runs in a web browser on phones and laptops. It provides screening, personalised results, a daily programme, practice tools, progress tracking and a safety protocol. It also supports a 6-week research pilot with anonymised data export. Saathi does not diagnose or treat any disorder.

### 1.3 Definitions
| Term | Meaning |
| --- | --- |
| CBT | Cognitive behavioural therapy |
| GAD-7 | 7-item Generalised Anxiety Disorder scale (public domain) |
| PHQ-9 | 9-item Patient Health Questionnaire for depression (public domain) |
| Mini-SPIN | 3-item social anxiety screen (copyrighted, licence needed) |
| Exposure | Facing feared situations step by step |
| Risk flag | Record created when answers meet the safety rule |
| Participant code | Random code (e.g. P-7K2QD) that replaces a name in research data |
| wpm | Words per minute |

### 1.4 References
See the project plan's reference list, in particular Clark & Wells (1995), Spitzer et al. (2006), Kroenke et al. (2001), NICE CG159 (2013) and the Digital Personal Data Protection Act, 2023.

## 2. Overall description

### 2.1 Product perspective
A single-page React progressive web app backed by Supabase (PostgreSQL, Auth, Edge Functions). Data is saved on the device first and synced to the participant's account; without Supabase settings the app runs in local-only mode.

### 2.2 User classes
| User | Description | Main needs |
| --- | --- | --- |
| Participant | Student aged 18–25, English or Hindi | Private screening, short daily tasks, visible progress, safety |
| Researcher | Project team member | Anonymised data, engagement figures |
| Clinical advisor | Psychologist or college counsellor | Risk alerts, content review |
| Administrator | Team lead | Deploy, manage accounts, withdraw participants |

### 2.3 Operating environment
Current Chrome, Edge, Firefox and Safari on Android, iOS, Windows and macOS. Live speech recognition requires Chrome or Edge. Camera and microphone require HTTPS.

### 2.4 Constraints
- Must follow the Digital Personal Data Protection Act, 2023.
- Copyrighted questionnaires only with written licence.
- Audio and video must never leave the device.
- Must run on a free hosting and database tier.

### 2.5 Assumptions
Participants have a smartphone or laptop with internet access, and can read English or Hindi.

## 3. Functional requirements

Priority: **M** must, **S** should, **C** could.

### 3.1 Onboarding and consent
| ID | Requirement | Priority |
| --- | --- | --- |
| FR-1 | The system shall show the consent information in the chosen language before any question. | M |
| FR-2 | The system shall not allow use until the participant ticks the consent box. | M |
| FR-3 | The system shall generate a random participant code and store the consent time. | M |
| FR-4 | The system shall let the user switch between English and Hindi at any time. | M |

### 3.2 Screening
| ID | Requirement | Priority |
| --- | --- | --- |
| FR-5 | The system shall present the social profile, communication profile, GAD-7 and PHQ-9 one part at a time. | M |
| FR-6 | The system shall require every item of a part to be answered before moving on. | M |
| FR-7 | The system shall score GAD-7 with cut-offs 5, 10, 15 and PHQ-9 with cut-offs 5, 10, 15, 20. | M |
| FR-8 | The system shall label project-made profiles as not clinically validated. | M |
| FR-9 | The system shall store each completed questionnaire with item scores, total and timestamp. | M |
| FR-10 | The system shall remind the user to re-take the check-in every 14 days. | S |
| FR-11 | The system shall support adding licensed instruments (Mini-SPIN, SPIN) through configuration. | S |

### 3.3 Safety
| ID | Requirement | Priority |
| --- | --- | --- |
| FR-12 | The system shall show the Tele-MANAS helpline on every screen. | M |
| FR-13 | When PHQ-9 item 9 > 0, PHQ-9 ≥ 20 or GAD-7 ≥ 15, the system shall open the support page immediately and record a risk flag. | M |
| FR-14 | In the pilot, the system shall alert the clinical advisor within 24 hours of a risk flag, if the participant consented. | M (pilot) |
| FR-15 | The system shall recommend professional help when GAD-7 or PHQ-9 ≥ 10 or social difficulty is high. | M |

### 3.4 Results and programme
| ID | Requirement | Priority |
| --- | --- | --- |
| FR-16 | The system shall show each score as a bar with a plain-language explanation. | M |
| FR-17 | The system shall recommend focus weeks from the profile scores. | S |
| FR-18 | The system shall provide 8 weeks of content, each with a lesson, tips and 7 daily tasks tagged by technique. | M |
| FR-19 | The system shall let the user mark a task done with nervousness before/after (0–10) and a note, and undo it. | M |
| FR-20 | The system shall show the current week and next undone task on the home screen. | M |

### 3.5 Practice tools
| ID | Requirement | Priority |
| --- | --- | --- |
| FR-21 | Breathing timer with 4 s in / 7 s out guidance and selectable rounds. | M |
| FR-22 | Thought record with situation, thought, belief %, evidence, balanced thought, belief after. | M |
| FR-23 | Prediction vs. result log for behavioural experiments. | M |
| FR-24 | Fear ladder: add steps rated 0–100, sorted easiest first, log tries with before/after ratings. | M |
| FR-25 | Speaking coach: live wpm and filler count using in-browser speech recognition, with passage-reading fallback. | M |
| FR-26 | Eye-contact trainer: look/glance-away rhythm, optional camera preview, comfort rating. | S |
| FR-27 | Automatic gaze estimation with MediaPipe Face Landmarker. | C |
| FR-28 | Daily diary: mood, nervousness, sleep hours, exercise minutes, note. | M |

### 3.6 Progress and data
| ID | Requirement | Priority |
| --- | --- | --- |
| FR-29 | The system shall chart questionnaire totals and diary ratings over time. | M |
| FR-30 | The system shall show tasks completed, average nervousness drop and latest speaking pace. | S |
| FR-31 | The system shall export the user's data as CSV and JSON identified only by participant code. | M |
| FR-32 | The system shall delete all of the user's data on request after confirmation. | M |
| FR-33 | The researcher dashboard shall show anonymised assessments and engagement only. | M (pilot) |
| FR-34 | Participants shall sign in with email and password; data shall sync across devices and survive offline use. | M |
| FR-35 | Signing out shall remove the participant's data from the device. | M |
| FR-36 | The app shall ask the System Usability Scale once from week 6. | M (pilot) |

## 4. Non-functional requirements
| ID | Category | Requirement |
| --- | --- | --- |
| NFR-1 | Performance | First load under 3 s on a mid-range Android phone over 4G; JavaScript bundle under 150 KB gzipped. |
| NFR-2 | Usability | System Usability Scale mean of 68 or more in the pilot. |
| NFR-3 | Accessibility | WCAG 2.1 AA: contrast, keyboard use, visible focus, 44 px touch targets, works at 360 px width. |
| NFR-4 | Privacy | No audio/video upload; names and emails kept apart from research data; data deleted after the study. |
| NFR-5 | Security | HTTPS only; row-level security on every table; research views not readable by participants. |
| NFR-6 | Reliability | Works offline for tools and diary once loaded (pilot: progressive web app). |
| NFR-7 | Maintainability | Scoring, risk and speech logic covered by unit tests; content kept in data files. |
| NFR-8 | Localisation | All interface text available in English and Hindi. |

## 5. Data requirements
See `supabase/schema.sql`. Main entities: participants, assessments, task_logs, thought_records, predictions, fear_ladder, ladder_tries, practice_sessions, daily_diary, risk_flags.

## 6. Use cases

**UC-1 First use.** Participant opens the link → chooses language → reads consent → agrees → takes check-in → sees results → opens programme.

**UC-2 Daily use.** Participant opens app → sees today's step → opens the linked tool → marks the step done with before/after ratings → writes diary entry.

**UC-3 Risk.** Participant answers PHQ-9 item 9 above zero → app shows support page with helplines → risk flag stored → (pilot) advisor alerted.

**UC-4 Re-test.** 14 days after the last check-in, home screen shows "Re-test due" → participant re-takes check-in → progress chart updates.

**UC-5 Withdrawal.** Participant opens Settings → deletes data (or asks the team to withdraw) → data removed.

## 7. Acceptance tests
| Test | Expected result | Status |
| --- | --- | --- |
| GAD-7 totals 4, 5, 10, 15 | Minimal, mild, moderate, severe | Automated, passing |
| PHQ-9 item 9 = 1, total 1 | Risk flag, support page opens | Automated + end-to-end, passing |
| Complete check-in with low scores | Results page, no risk flag | End-to-end, passing |
| Mark task done | Task struck through, counts update on home | End-to-end, passing |
| Speaking: 65 words in 30 s | 130 wpm | Automated, passing |
| 400 px wide screen | No sideways scrolling on any page | End-to-end, passing |
| Participant B reads or writes A's rows | Refused by row-level security | SQL test, passing |
| Participant deletes a risk flag | Refused | SQL test, passing |
| Researcher functions called by a participant | Refused | SQL test, passing |
| Device state uploaded, restored on a new device, nothing re-sent | Identical data, zero writes | Integration test on PostgreSQL, passing |
| Advisor alert only with consent, code only | One email / none | Deno test, passing |
