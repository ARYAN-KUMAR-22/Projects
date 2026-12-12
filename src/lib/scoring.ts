import { INSTRUMENTS, type InstrumentId } from '../data/instruments';

export type Severity = 'low' | 'mild' | 'moderate' | 'high' | 'severe';

export interface Score {
  instrument: InstrumentId;
  total: number;
  max: number;
  severity: Severity;
  label: string;
}

export function maxScore(id: InstrumentId): number {
  const ins = INSTRUMENTS[id];
  return ins.items.length * (ins.options.length - 1);
}

export function total(items: number[]): number {
  return items.reduce((s, v) => s + (Number.isFinite(v) ? v : 0), 0);
}

/** Published GAD-7 cut-offs: 5 mild, 10 moderate, 15 severe. */
export function gad7Severity(t: number): [Severity, string] {
  if (t >= 15) return ['severe', 'Severe anxiety'];
  if (t >= 10) return ['moderate', 'Moderate anxiety'];
  if (t >= 5) return ['mild', 'Mild anxiety'];
  return ['low', 'Minimal anxiety'];
}

/** Published PHQ-9 cut-offs: 5 mild, 10 moderate, 15 moderately severe, 20 severe. */
export function phq9Severity(t: number): [Severity, string] {
  if (t >= 20) return ['severe', 'Severe depression symptoms'];
  if (t >= 15) return ['high', 'Moderately severe depression symptoms'];
  if (t >= 10) return ['moderate', 'Moderate depression symptoms'];
  if (t >= 5) return ['mild', 'Mild depression symptoms'];
  return ['low', 'Minimal depression symptoms'];
}

/** Project-made profiles: quarters of the maximum. Descriptive only. */
export function profileSeverity(t: number, max: number): [Severity, string] {
  const f = max ? t / max : 0;
  if (f >= 0.75) return ['high', 'High difficulty'];
  if (f >= 0.5) return ['moderate', 'Moderate difficulty'];
  if (f >= 0.25) return ['mild', 'Mild difficulty'];
  return ['low', 'Low difficulty'];
}

/**
 * SUS raw points (0–40): answers are stored as 0–4 (strongly disagree … strongly agree).
 * Odd-numbered statements score the answer, even-numbered ones score 4 minus the answer.
 */
export function susRaw(items: number[]): number {
  return items.reduce((s, v, i) => s + (i % 2 === 0 ? v : 4 - v), 0);
}
/** SUS on its usual 0–100 scale. */
export const susScore = (items: number[]) => susRaw(items) * 2.5;

/** Value stored in the database's total column (an integer). */
export function storedTotal(id: InstrumentId, items: number[]): number {
  return id === 'sus' ? susRaw(items) : total(items);
}

export function score(id: InstrumentId, items: number[]): Score {
  if (id === 'sus') {
    const v = susScore(items);
    return { instrument: id, total: v, max: 100, severity: v >= 68 ? 'low' : 'moderate', label: v >= 68 ? 'Above average usability' : 'Below average usability' };
  }
  const t = total(items);
  const max = maxScore(id);
  const [severity, label] =
    id === 'gad7' ? gad7Severity(t) : id === 'phq9' ? phq9Severity(t) : profileSeverity(t, max);
  return { instrument: id, total: t, max, severity, label };
}

export interface RiskResult {
  flagged: boolean;
  reasons: string[];
}

/** Safety rule from the project's protocol: PHQ-9 item 9 above 0, or GAD-7 of 15+, or PHQ-9 of 20+. */
export function risk(answers: Partial<Record<InstrumentId, number[]>>): RiskResult {
  const reasons: string[] = [];
  const phq = answers.phq9;
  if (phq && (phq[8] ?? 0) > 0) reasons.push('PHQ-9 item 9 answered above "Not at all"');
  if (phq && total(phq) >= 20) reasons.push('PHQ-9 score 20 or more');
  const gad = answers.gad7;
  if (gad && total(gad) >= 15) reasons.push('GAD-7 score 15 or more');
  return { flagged: reasons.length > 0, reasons };
}

/** Week numbers (1–8) to emphasise, highest-difficulty area first. */
export function focusWeeks(social: number, comm: number): number[] {
  const s = social / maxScore('social');
  const c = comm / maxScore('comm');
  const socialWeeks = [1, 3, 5, 7];
  const commWeeks = [4, 6];
  return s >= c ? [...socialWeeks, ...commWeeks] : [...commWeeks, ...socialWeeks];
}
