import { describe, expect, it } from 'vitest';
import { countFillers, paceAdvice, wordCount, wordsPerMinute } from './speech';

describe('speech helpers', () => {
  it('counts words', () => {
    expect(wordCount('  hello there   friend ')).toBe(3);
    expect(wordCount('')).toBe(0);
  });
  it('computes words per minute', () => {
    expect(wordsPerMinute(130, 60)).toBe(130);
    expect(wordsPerMinute(65, 30)).toBe(130);
    expect(wordsPerMinute(10, 0)).toBe(0);
  });
  it('counts filler words, including multi-word and Hindi fillers', () => {
    expect(countFillers('Um, I was, like, going there, you know.')).toBe(3);
    expect(countFillers('matlab main gaya tha')).toBe(1);
    expect(countFillers('I liked it')).toBe(0);
  });
  it('gives pace advice', () => {
    expect(paceAdvice(200)).toMatch(/fast/);
    expect(paceAdvice(130)).toMatch(/Good/);
  });
});
