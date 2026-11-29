import { describe, expect, it } from 'vitest';
import { arrowShape, pageTarget, seededRandom, writeOnSchedule, writeOnTotal } from './marginMath';

describe('writeOnSchedule', () => {
  it('starts each note after the previous one has finished', () => {
    const slots = writeOnSchedule([5, 3], 16);
    expect(slots[0]).toEqual({ start: 0, end: 64 });
    expect(slots[1]).toEqual({ start: 80, end: 112 });
  });

  it('adds an optional gap between notes', () => {
    const slots = writeOnSchedule([2, 2], 10, 100);
    expect(slots[1]?.start).toBe(120);
  });

  it('collapses to zero with no time per character (reduced motion)', () => {
    expect(writeOnSchedule([10, 20], 0)).toEqual([
      { start: 0, end: 0 },
      { start: 0, end: 0 },
    ]);
  });

  it('totals the last character plus its fade', () => {
    expect(writeOnTotal(writeOnSchedule([5, 3], 16), 120)).toBe(232);
    expect(writeOnTotal([], 120)).toBe(0);
  });
});

describe('seededRandom', () => {
  it('is deterministic per seed and stays in [0, 1)', () => {
    const a = seededRandom('hands:redo');
    const b = seededRandom('hands:redo');
    const c = seededRandom('cat:learned');
    const xs = [a(), a(), a()];
    expect([b(), b(), b()]).toEqual(xs);
    expect(c()).not.toBe(xs[0]);
    for (const x of xs) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
    }
  });
});

describe('pageTarget', () => {
  const book = { left: 100, top: 50, width: 800, height: 560 };

  it('maps percentages onto the right page', () => {
    expect(pageTarget(book, 'right', 0, 0)).toEqual({ x: 500, y: 50 });
    expect(pageTarget(book, 'right', 50, 50)).toEqual({ x: 700, y: 330 });
  });

  it('maps percentages onto the left page', () => {
    expect(pageTarget(book, 'left', 100, 100)).toEqual({ x: 500, y: 610 });
  });
});

describe('arrowShape', () => {
  const from = { x: 200, y: 400 };
  const to = { x: 700, y: 330 };

  it('ends exactly on the target', () => {
    const { shaft, head, tip } = arrowShape(from, to, 'hands:redo');
    expect(tip).toEqual(to);
    expect(shaft.endsWith('700 330')).toBe(true);
    expect(head).toContain('L 700 330');
  });

  it('starts near the note, within the jitter', () => {
    const { shaft } = arrowShape(from, to, 'hands:redo');
    const [, sx, sy] = /^M ([\d.-]+) ([\d.-]+)/.exec(shaft) ?? [];
    expect(Math.abs(Number(sx) - 200)).toBeLessThanOrEqual(2);
    expect(Math.abs(Number(sy) - 400)).toBeLessThanOrEqual(2);
  });

  it('keeps its shape for the same seed and varies between seeds', () => {
    expect(arrowShape(from, to, 'a')).toEqual(arrowShape(from, to, 'a'));
    expect(arrowShape(from, to, 'a').shaft).not.toBe(arrowShape(from, to, 'b').shaft);
  });

  it('bows upwards for a right-to-left arrow too', () => {
    const { shaft } = arrowShape({ x: 400, y: 100 }, { x: 0, y: 100 }, 'flat');
    const [, , cy] = /Q ([\d.-]+) ([\d.-]+)/.exec(shaft) ?? [];
    expect(Number(cy)).toBeLessThan(100);
  });

  it('bows upwards for a left-to-right arrow', () => {
    const { shaft } = arrowShape({ x: 0, y: 100 }, { x: 400, y: 100 }, 'flat');
    const [, , cy] = /Q ([\d.-]+) ([\d.-]+)/.exec(shaft) ?? [];
    expect(Number(cy)).toBeLessThan(100);
  });
});
