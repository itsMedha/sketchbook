import { describe, expect, it } from 'vitest';
import {
  SOUND_FILES,
  flipSound,
  pickFile,
  playbackRate,
  readSoundSetting,
  writeSoundSetting,
} from './soundChoice';

describe('pickFile', () => {
  it('spreads page turns across the three files', () => {
    expect(pickFile('turn', 0)).toBe('page-turn-1.mp3');
    expect(pickFile('turn', 0.5)).toBe('page-turn-2.mp3');
    expect(pickFile('turn', 0.999)).toBe('page-turn-3.mp3');
  });

  it('has one file each for the band and the cover', () => {
    expect(pickFile('band', 0.7)).toBe('band-snap.mp3');
    expect(pickFile('cover', 0.2)).toBe('cover-open.mp3');
    expect(SOUND_FILES.turn).toHaveLength(3);
  });
});

describe('playbackRate', () => {
  it('varies page turns between 0.95 and 1.05', () => {
    expect(playbackRate('turn', 0)).toBeCloseTo(0.95);
    expect(playbackRate('turn', 0.999)).toBeCloseTo(1.05, 2);
    expect(playbackRate('band', 0.9)).toBe(1);
  });
});

describe('sound setting', () => {
  it('defaults to off', () => {
    expect(readSoundSetting(null)).toBe(false);
    expect(readSoundSetting({ getItem: () => null })).toBe(false);
  });

  it('round-trips through storage', () => {
    const store = new Map<string, string>();
    const storage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
    };
    writeSoundSetting(storage, true);
    expect(readSoundSetting(storage)).toBe(true);
    writeSoundSetting(storage, false);
    expect(readSoundSetting(storage)).toBe(false);
  });

  it('survives storage that throws', () => {
    const throwing = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
    };
    expect(readSoundSetting(throwing)).toBe(false);
    expect(() => writeSoundSetting(throwing, true)).not.toThrow();
  });
});

describe('flipSound', () => {
  it('plays the cover sound only when a cover opens', () => {
    expect(flipSound(0, 'fwd', 14)).toBe('cover');
    expect(flipSound(13, 'back', 14)).toBe('cover');
    expect(flipSound(0, 'back', 14)).toBe('turn');
    expect(flipSound(5, 'fwd', 14)).toBe('turn');
  });
});
