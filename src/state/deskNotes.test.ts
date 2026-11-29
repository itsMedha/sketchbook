import { describe, expect, it } from 'vitest';
import { RULED_LINES, cardRows, leader, pageNotes } from './deskNotes';

describe('cardRows', () => {
  it('keeps only the fields that exist, in order, from 136 every 35', () => {
    const rows = cardRows({ title: 'Spider girl', sip: 'masala chai', medium: 'ink + wash', time: '2 hrs' });
    expect(rows).toEqual([
      { key: 'medium', value: 'ink + wash', y: 136 },
      { key: 'time', value: '2 hrs', y: 171 },
      { key: 'sip', value: 'masala chai', y: 206 },
    ]);
  });

  it('tightens to 128 every 30 with five rows', () => {
    const rows = cardRows({ title: 't', medium: 'a', time: 'b', where: 'c', soundtrack: 'd', sip: 'e' });
    expect(rows.map((r) => r.y)).toEqual([128, 158, 188, 218, 248]);
  });

  it('is empty without a label', () => {
    expect(cardRows(undefined)).toEqual([]);
  });
});

describe('leader', () => {
  it('runs from 10 after the label to 10 before the value, 6 above the baseline', () => {
    expect(leader(120, 300, 136)).toEqual({ x1: 130, x2: 290, y: 130 });
  });
});

describe('pageNotes', () => {
  it('puts headings and statements on alternate ruled lines, 24 above each', () => {
    const notes = pageNotes({
      redo: 'the left hand',
      drawing: 'spiders on my face',
      learned: 'heavy blacks',
    });
    expect(notes.map((n) => [n.key, n.label, n.headingY, n.textY])).toEqual([
      ['drawing', 'drawing', 608 - 24, 748 - 24],
      ['learned', 'learned', 889 - 24, 1029 - 24],
      ['redo', "i'd redo", 1169 - 24, 1310 - 24],
    ]);
  });

  it('fills from the top when a note is missing', () => {
    expect(pageNotes({ redo: 'x' })).toEqual([
      { key: 'redo', label: "i'd redo", text: 'x', headingY: 584, textY: 724 },
    ]);
  });

  it('never writes on the lines under the lily or the shell', () => {
    const used = pageNotes({ drawing: 'a', learned: 'b', redo: 'c' }).flatMap((n) => [
      n.headingY + 24,
      n.textY + 24,
    ]);
    for (const line of [RULED_LINES[0], RULED_LINES[7], RULED_LINES[8]]) expect(used).not.toContain(line);
  });
});
