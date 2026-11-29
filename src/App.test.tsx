import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import App from './App';
import { book } from './content/book';
import { spreadCount } from './content/derive';
import { installMatchMedia } from './test/matchMedia';

// These tests check layout and content, not animation: with reduced motion, flips land instantly.
// Opening still waits for the band to fade and the short open delay, so make those near-instant.
beforeAll(() => {
  installMatchMedia(true);
  document.documentElement.style.setProperty('--panel-ms', '1ms');
  document.documentElement.style.setProperty('--margin-out-ms', '1ms');
  document.documentElement.style.setProperty('--band-open-delay-ms', '0ms');
});
afterAll(() => {
  document.documentElement.style.removeProperty('--panel-ms');
  document.documentElement.style.removeProperty('--margin-out-ms');
  document.documentElement.style.removeProperty('--band-open-delay-ms');
});

const openCount = spreadCount(book);
const next = () => fireEvent.click(screen.getByRole('button', { name: /next page|open the book/i }));
const prev = () => fireEvent.click(screen.getByRole('button', { name: 'Previous page' }));
const pill = () => screen.getByTestId('page-pill').textContent;
const bookEl = () => screen.getByRole('region', { name: `${book.title}, ${book.volume}` });
/** From the closed cover: "next" pulls the band off, then the book opens. */
const openBook = async () => {
  next();
  await waitFor(() => expect(bookEl()).toHaveAttribute('data-view', '1'));
};

describe('App (book at rest)', () => {
  it('starts closed on the cover with nothing but the book (desktop v3: no intro)', () => {
    render(<App />);
    expect(pill()).toBe('cover');
    expect(bookEl()).toHaveAttribute('data-kind', 'closed-front');
    expect(screen.queryByText(book.intro.right)).toBeNull();
    expect(screen.queryByTestId('label-card')).toBeNull();
    expect(screen.queryByTestId('notes-page')).toBeNull();
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Remove elastic band' })).toBeInTheDocument();
  });

  it('removes the band with Enter and then opens', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Remove elastic band' }));
    await waitFor(() => expect(bookEl()).toHaveAttribute('data-view', '1'));
  });

  it('reaches every view forwards and backwards with the buttons', async () => {
    render(<App />);
    await openBook();
    expect(screen.queryByRole('button', { name: 'Remove elastic band' })).toBeNull();
    for (let view = 2; view <= openCount + 1; view++) {
      next();
      expect(bookEl()).toHaveAttribute('data-view', String(view));
    }
    expect(pill()).toBe('back cover');
    // The back cover shows only the book too (the outro is hidden on desktop for now).
    await waitFor(() => expect(screen.queryByTestId('notes-page')).toBeNull());
    expect(screen.queryByText(book.outro.message)).toBeNull();
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();

    for (let view = openCount; view >= 0; view--) {
      prev();
      expect(bookEl()).toHaveAttribute('data-view', String(view));
    }
    expect(pill()).toBe('cover');
  });

  it('shows the notes and label of the first spread', async () => {
    render(<App />);
    await openBook();
    const first = book.spreads[0];
    // The v3 desk pill counts the drawings' spreads, not the extra inside-back view.
    expect(pill()).toBe(`page 1 of ${book.spreads.length}`);
    // Desktop v3: the notes are on the right page, the label on the left card (both also as hidden text).
    if (first?.notes?.drawing)
      expect(
        within(await screen.findByTestId('notes-page')).getAllByText(new RegExp(first.notes.drawing)).length,
      ).toBeGreaterThan(0);
    if (first?.label)
      expect(
        within(await screen.findByTestId('label-card')).getAllByText(first.label.title).length,
      ).toBeGreaterThan(0);
  });

  it('splits a full-bleed image across facing pages and dims the notes', async () => {
    const index = book.spreads.findIndex((s) => s.layout === 'full-bleed');
    expect(index).toBeGreaterThanOrEqual(0);
    render(<App initialView={index + 1} />);

    const spread = book.spreads[index];
    const visible = screen.getAllByAltText(spread?.image?.alt ?? '');
    // Exactly two images carry the alt text (the two halves), both visible to assistive tech.
    expect(visible).toHaveLength(2);
    expect(visible.map((img) => img.className).sort()).toEqual(
      [expect.stringContaining('half-left'), expect.stringContaining('half-right')].sort(),
    );
    // Both paper notes step back to 35% until hovered.
    const page = await screen.findByTestId('notes-page');
    expect(page.querySelector('[data-dim]')).not.toBeNull();
    expect((await screen.findByTestId('label-card')).querySelector('[data-dim]')).not.toBeNull();
  });

  it('marks only the two faces on top as visible to assistive tech', () => {
    render(<App initialView={2} />);
    const faces = bookEl().querySelectorAll('[data-face]:not([aria-hidden])');
    expect(faces).toHaveLength(2);
  });

  it('shows a real blank page as decorative paper (empty alt text)', () => {
    render(<App initialView={1} />);
    const left = bookEl().querySelectorAll('[data-face]:not([aria-hidden]) img')[0];
    expect(left).toHaveAttribute('alt', '');
    expect(left?.getAttribute('src')).toContain('-left');
  });

  it('uses the paper image for blank sides, with empty alt text', () => {
    // The last open view: the final page's back and the inside of the back cover.
    render(<App initialView={openCount} />);
    const blank = bookEl().querySelector('[data-face="blank"]:not([aria-hidden]) img');
    expect(blank).not.toBeNull();
    expect(blank).toHaveAttribute('alt', '');
    expect(blank?.getAttribute('src')).toContain(book.paper);
  });
});
