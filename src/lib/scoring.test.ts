import { describe, expect, it } from 'vitest';
import { susScore, focusWeeks, gad7Severity, maxScore, phq9Severity, profileSeverity, risk, score } from './scoring';

describe('maximum scores', () => {
  it('match the published ranges', () => {
    expect(maxScore('gad7')).toBe(21);
    expect(maxScore('phq9')).toBe(27);
    expect(maxScore('social')).toBe(40);
    expect(maxScore('comm')).toBe(24);
  });
});

describe('GAD-7 cut-offs', () => {
  it.each([
    [0, 'low'], [4, 'low'], [5, 'mild'], [9, 'mild'],
    [10, 'moderate'], [14, 'moderate'], [15, 'severe'], [21, 'severe'],
  ])('%i -> %s', (t, s) => expect(gad7Severity(t)[0]).toBe(s));
});

describe('PHQ-9 cut-offs', () => {
  it.each([
    [4, 'low'], [5, 'mild'], [10, 'moderate'], [15, 'high'], [19, 'high'], [20, 'severe'],
  ])('%i -> %s', (t, s) => expect(phq9Severity(t)[0]).toBe(s));
});

describe('profiles', () => {
  it('use quarters of the maximum', () => {
    expect(profileSeverity(9, 40)[0]).toBe('low');
    expect(profileSeverity(10, 40)[0]).toBe('mild');
    expect(profileSeverity(20, 40)[0]).toBe('moderate');
    expect(profileSeverity(30, 40)[0]).toBe('high');
  });
});

describe('score()', () => {
  it('totals items and labels them', () => {
    const s = score('gad7', [2, 2, 2, 2, 1, 1, 0]);
    expect(s.total).toBe(10);
    expect(s.severity).toBe('moderate');
  });
});

describe('risk()', () => {
  it('flags PHQ-9 item 9 above zero even with a low total', () => {
    const r = risk({ phq9: [0, 0, 0, 0, 0, 0, 0, 0, 1] });
    expect(r.flagged).toBe(true);
  });
  it('flags GAD-7 of 15', () => {
    expect(risk({ gad7: [3, 3, 3, 3, 3, 0, 0] }).flagged).toBe(true);
  });
  it('does not flag low scores', () => {
    expect(risk({ gad7: [1, 1, 1, 1, 0, 0, 0], phq9: [1, 1, 1, 1, 0, 0, 0, 0, 0] }).flagged).toBe(false);
  });
});

describe('focusWeeks()', () => {
  it('puts social weeks first when social difficulty is higher', () => {
    expect(focusWeeks(30, 6)[0]).toBe(1);
  });
  it('puts speaking weeks first when communication difficulty is higher', () => {
    expect(focusWeeks(5, 20)[0]).toBe(4);
  });
});

describe('SUS', () => {
  it('scores the published examples', () => {
    expect(susScore([4, 0, 4, 0, 4, 0, 4, 0, 4, 0])).toBe(100);
    expect(susScore([0, 4, 0, 4, 0, 4, 0, 4, 0, 4])).toBe(0);
    expect(susScore([2, 2, 2, 2, 2, 2, 2, 2, 2, 2])).toBe(50);
    expect(susScore([3, 1, 3, 1, 3, 1, 3, 1, 3, 1])).toBe(75);
  });
});
