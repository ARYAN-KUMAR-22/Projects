import { useStore } from './store';

// Interface text in English and Hindi. Programme content and questionnaire items
// are English in this build; validated Hindi questionnaire versions must come
// from their official sources before the pilot.
const STRINGS = {
  appName: { en: 'Saathi', hi: 'साथी' },
  tagline: { en: 'Build social confidence, one small step a day', hi: 'हर दिन एक छोटा कदम, आत्मविश्वास की ओर' },
  today: { en: 'Today', hi: 'आज' },
  check: { en: 'Check-in', hi: 'जाँच' },
  programme: { en: 'Programme', hi: 'कार्यक्रम' },
  tools: { en: 'Tools', hi: 'अभ्यास' },
  progress: { en: 'Progress', hi: 'प्रगति' },
  settings: { en: 'Settings', hi: 'सेटिंग्स' },
  crisis: {
    en: 'Feeling unsafe or very low? Call Tele-MANAS, free and 24/7: 14416 or 1-800-891-4416.',
    hi: 'असुरक्षित या बहुत उदास महसूस कर रहे हैं? Tele-MANAS पर मुफ़्त कॉल करें, 24 घंटे: 14416 या 1-800-891-4416.',
  },
  notDiagnosis: {
    en: 'Saathi is a self-help tool, not a diagnosis or a replacement for a doctor or counsellor.',
    hi: 'साथी एक स्व-सहायता साधन है, यह निदान या डॉक्टर/काउंसलर का विकल्प नहीं है।',
  },
  start: { en: 'Start', hi: 'शुरू करें' },
  next: { en: 'Next', hi: 'आगे' },
  back: { en: 'Back', hi: 'पीछे' },
  save: { en: 'Save', hi: 'सहेजें' },
  done: { en: 'Done', hi: 'पूरा हुआ' },
  language: { en: 'Language', hi: 'भाषा' },
  consentTitle: { en: 'Before you begin', hi: 'शुरू करने से पहले' },
  consentAgree: { en: 'I have read this and I agree', hi: 'मैंने इसे पढ़ लिया है और मैं सहमत हूँ' },
  anxietyBefore: { en: 'Nervousness before (0–10)', hi: 'पहले घबराहट (0–10)' },
  anxietyAfter: { en: 'Nervousness after (0–10)', hi: 'बाद में घबराहट (0–10)' },
  note: { en: 'Note', hi: 'नोट' },
  week: { en: 'Week', hi: 'सप्ताह' },
  day: { en: 'Day', hi: 'दिन' },
} as const;

export type StrKey = keyof typeof STRINGS;

export function useT() {
  const { s } = useStore();
  return (k: StrKey) => STRINGS[k][s.lang];
}
