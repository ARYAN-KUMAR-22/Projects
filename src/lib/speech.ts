// Pure helpers for the speaking coach, kept separate so they can be unit-tested.

const FILLERS = ['um', 'umm', 'uh', 'uhh', 'erm', 'hmm', 'like', 'basically', 'actually', 'matlab', 'you know', 'i mean', 'मतलब'];
// Note: "like" and "actually" are also real words, so counts are an estimate.

export function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function wordsPerMinute(words: number, seconds: number): number {
  if (seconds <= 0) return 0;
  return Math.round((words / seconds) * 60);
}

export function countFillers(text: string): number {
  const t = ' ' + text.toLowerCase().replace(/[.,!?;:]/g, ' ').replace(/\s+/g, ' ') + ' ';
  return FILLERS.reduce((n, f) => n + (t.split(` ${f} `).length - 1), 0);
}

export function paceAdvice(wpm: number): string {
  if (wpm === 0) return '';
  if (wpm > 170) return 'Too fast. Slow down and pause at every full stop.';
  if (wpm > 150) return 'A little fast. Try adding small pauses between sentences.';
  if (wpm >= 110) return 'Good, clear pace. Most listeners follow this easily.';
  return 'Quite slow. That is fine while practising; aim for 120–150.';
}

export const PASSAGES = {
  en: 'Every morning I take a short walk before college. The air is cool and the streets are quiet. I notice the shops opening, the tea stalls getting busy and people starting their day. Walking helps me think clearly. By the time I reach class, I feel calm, awake and ready to talk to my friends.',
  hi: 'हर सुबह मैं कॉलेज जाने से पहले थोड़ी देर टहलता हूँ। हवा ठंडी होती है और सड़कें शांत रहती हैं। मैं दुकानों को खुलते, चाय की दुकानों पर भीड़ बढ़ते और लोगों को अपना दिन शुरू करते देखता हूँ। टहलने से मेरा मन साफ़ रहता है। कक्षा तक पहुँचते-पहुँचते मैं शांत और तैयार महसूस करता हूँ।',
};
