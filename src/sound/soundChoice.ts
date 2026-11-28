/** Which file plays for each sound (PLAN.md 3, 9.2, 9.11). Files live in public/sounds/. */
export type SoundName = 'turn' | 'band' | 'cover';

export const SOUND_FILES: Record<SoundName, string[]> = {
  turn: ['page-turn-1.mp3', 'page-turn-2.mp3', 'page-turn-3.mp3'],
  band: ['band-snap.mp3'],
  cover: ['cover-open.mp3'],
};

/** Pick one of a sound's files from a random number in [0, 1). */
export function pickFile(name: SoundName, r: number): string {
  const files = SOUND_FILES[name];
  return files[Math.min(files.length - 1, Math.floor(r * files.length))] ?? files[0] ?? '';
}

/** Page turns vary their pitch a little (0.95–1.05) so repeats don't sound mechanical. */
export function playbackRate(name: SoundName, r: number): number {
  return name === 'turn' ? 0.95 + r * 0.1 : 1;
}

export const SOUND_STORAGE_KEY = 'sketchbook:sound';

/** Saved setting → on/off. Default off; storage may be unavailable. */
export function readSoundSetting(storage: Pick<Storage, 'getItem'> | null): boolean {
  try {
    return storage?.getItem(SOUND_STORAGE_KEY) === 'on';
  } catch {
    return false;
  }
}

export function writeSoundSetting(storage: Pick<Storage, 'setItem'> | null, on: boolean): void {
  try {
    storage?.setItem(SOUND_STORAGE_KEY, on ? 'on' : 'off');
  } catch {
    // private mode / blocked storage: the setting just won't persist
  }
}

/** Opening either cover gets the heavier cover sound; every other turn is a page turn. */
export function flipSound(leaf: number, dir: 'fwd' | 'back', leafCount: number): SoundName {
  const opensFront = leaf === 0 && dir === 'fwd';
  const opensBack = leaf === leafCount - 1 && dir === 'back';
  return opensFront || opensBack ? 'cover' : 'turn';
}
