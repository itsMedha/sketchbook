import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import App from '../../App';
import { SOUND_STORAGE_KEY } from '../../sound/soundChoice';
import { installMatchMedia } from '../../test/matchMedia';

beforeAll(() => installMatchMedia(true));
afterEach(() => {
  window.localStorage.clear();
  vi.unstubAllGlobals();
});

const toolbar = () => screen.getByRole('navigation', { name: 'Book controls' });

describe('Toolbar', () => {
  it('labels every button', () => {
    render(<App initialView={2} />);
    const buttons = within(toolbar()).getAllByRole('button');
    expect(buttons).toHaveLength(6);
    for (const b of buttons) expect(b).toHaveAccessibleName();
  });

  it('toggles sound, off by default, and remembers it', () => {
    render(<App initialView={2} />);
    const sound = within(toolbar()).getByRole('button', { name: 'Paper sounds' });
    expect(sound).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(sound);
    expect(sound).toHaveAttribute('aria-pressed', 'true');
    expect(window.localStorage.getItem(SOUND_STORAGE_KEY)).toBe('on');
  });

  it('copies the link and says so when there is no share sheet', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { ...navigator, share: undefined, clipboard: { writeText } });
    render(<App initialView={3} />);
    await act(async () => {
      fireEvent.click(within(toolbar()).getByRole('button', { name: 'Share this page' }));
    });
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining('#/p/3'));
    expect(await screen.findByText('link copied')).toBeInTheDocument();
  });

  it('only offers zoom while the book is open (the v3 desk hides it when closed)', () => {
    render(<App />);
    expect(within(toolbar()).queryByRole('button', { name: 'Zoom into the drawing' })).toBeNull();
  });
});
