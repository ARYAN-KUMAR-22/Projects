# Ethics application: Saathi pilot study

Draft for the Institutional Ethics Committee. Fill in the blanks marked ____ and adapt it to your institute's form.

## 1. Study details
| Item | Details |
| --- | --- |
| Title | Feasibility and preliminary effectiveness of Saathi, a bilingual CBT-based web app for social anxiety in college students: a 6-week pilot study |
| Principal investigator | ____ (student), Department of ____ |
| Supervisor | ____ |
| Clinical advisor | ____ (licensed clinical psychologist / college counsellor), registration no. ____ |
| Duration | 6 weeks of app use + 1 week of interviews; total study period ____ to ____ |
| Funding | None |
| Risk category | Minimal risk, with a safety protocol for psychological distress |

## 2. Background and rationale
Social anxiety disorder affects about 12% of people during their lifetime and usually begins in adolescence (Kessler et al., 2005). In India the treatment gap for common mental disorders is about 70–92% (National Mental Health Survey, 2016). CBT is the most effective treatment (Mayo-Wilson et al., 2014), and guided internet-delivered CBT gives comparable results (Andersson et al., 2014). Few digital tools serve Indian students in Hindi or train specific skills such as eye contact and clear speech. This pilot tests whether such a tool is usable and associated with reduced symptoms.

## 3. Objectives
1. Measure change in social anxiety and general anxiety scores from week 0 to week 6.
2. Measure engagement (days active, tasks completed) and usability (System Usability Scale).
3. Explore participants' experiences through interviews.

## 4. Design
Single-group pre/post pilot with mixed methods. A waitlist control group will be added if approved separately.

## 5. Participants
- **Number:** 40 (34 needed for 80% power to detect d = 0.5 with a paired t-test at α = 0.05; 15% dropout allowance).
- **Recruitment:** posters and announcements in the college; no direct approach by teachers who grade the students.
- **Inclusion:** enrolled students aged 18–25; screening social anxiety score at or above the cut-off (Mini-SPIN ≥ 6 if licensed, otherwise ____); access to a smartphone or computer; able to read English or Hindi; written informed consent.
- **Exclusion:** currently receiving psychological treatment for anxiety; PHQ-9 item 9 above 0 at screening; PHQ-9 ≥ 20; self-reported diagnosis of psychosis or bipolar disorder.
- Students excluded for safety reasons are given helpline numbers and a referral to the college counsellor the same day.

## 6. Procedure
1. Participant reads the information sheet and signs the consent form (online, English or Hindi).
2. Week 0: baseline questionnaires in the app.
3. Weeks 1–6: participant follows the programme at their own pace (about 15–20 minutes a day).
4. Weeks 2 and 4: short check-in questionnaires.
5. Week 6: final questionnaires and usability scale.
6. Week 7: optional 20-minute interview (audio-recorded with separate consent, transcribed, recording deleted after transcription).

## 7. Measures
GAD-7 and PHQ-9 (public domain); social anxiety measure ____ (licence obtained on ____); project-made communication profile (descriptive only); System Usability Scale; app usage logs; interview transcripts.

## 8. Risks and how they are reduced
| Risk | Likelihood | Mitigation |
| --- | --- | --- |
| Temporary discomfort from exposure tasks | Likely, mild | Tasks are self-paced and optional; ladder starts at easy steps; breathing tool available |
| Distress or suicidal thoughts revealed by questionnaires | Possible | Helpline on every screen; automatic support page; clinical advisor alerted within 24 hours (with consent); daily check of risk flags by the PI |
| Breach of confidentiality | Unlikely | Participant codes; names and emails stored separately; row-level security; HTTPS; no audio/video upload |
| Feeling pressured to take part | Possible | Recruitment by poster; no link to grades; free withdrawal |
| Self-diagnosis or false reassurance | Possible | Clear statement that results are not a diagnosis; advice to seek help at moderate scores |

### Safety protocol
1. If PHQ-9 item 9 > 0, PHQ-9 ≥ 20 or GAD-7 ≥ 15, the app immediately shows Tele-MANAS (14416), 112 and the counsellor's contact.
2. A risk flag is stored. If the participant consented to advisor alerts, the clinical advisor receives the participant code within 24 hours and contacts the participant through the PI.
3. The PI checks for new flags every day during the study.
4. If a participant is in immediate danger, the PI calls 112 and informs the supervisor.
5. All flags and actions are logged.

## 9. Benefits
Participants may gain skills to manage social anxiety and learn about available support. The study informs the design of accessible mental-health tools for Indian students.

## 10. Data management
- Data stored in a Supabase project in region ____, protected by row-level security and HTTPS.
- Identifiable data (name, email) kept in a separate table accessible only to the PI and supervisor.
- Analysis uses only participant codes.
- Identifiable data deleted within ____ months after the study; anonymised data kept for ____ years for the report and any publication.
- Compliant with the Digital Personal Data Protection Act, 2023: purpose stated, consent obtained, minimum data collected, right to withdraw and erase.

## 11. Consent and withdrawal
Written online consent in English or Hindi (see `consent-form.md`). Participants may withdraw at any time without giving a reason, and may ask for their data to be deleted until analysis begins on ____.

## 12. Compensation
None. (Or: a certificate of participation, not linked to grades.)

## 13. Dissemination
Results will be reported in the final project report and may be submitted to a student conference. No individual will be identifiable.

## 14. Declarations
I confirm that the study will be carried out as described and that any change will be submitted to the committee for approval.

Principal investigator: ____ Date: ____
Supervisor: ____ Date: ____
