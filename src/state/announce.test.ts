import { describe, expect, it } from 'vitest';
import { announcement, speakableDate } from './announce';

describe('speakableDate', () => {
  it('spells out the month', () => {
    expect(speakableDate('14 july 2025')).toBe('14 July 2025');
    expect(speakableDate('2 aug 2025')).toBe('2 August 2025');
    expect(speakableDate('someday')).toBe('someday');
  });
});

describe('announcement', () => {
  it('names the covers', () => {
    expect(announcement(0, 13, undefined)).toBe('Front cover');
    expect(announcement(14, 13, undefined)).toBe('Back cover');
  });

  it('says the spread, date and title', () => {
    const spread = {
      id: 'o',
      layout: 'single' as const,
      date: '14 july 2025',
      label: { title: 'Orange season' },
    };
    expect(announcement(7, 13, spread)).toBe('Spread 7 of 13, 14 July 2025, Orange season');
  });

  it('leaves out what a spread does not have', () => {
    expect(announcement(13, 13, undefined)).toBe('Spread 13 of 13');
  });
});
