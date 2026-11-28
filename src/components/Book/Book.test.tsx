import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { book } from '../../content/book';
import { spreadCount } from '../../content/derive';
import { BookProvider } from '../../state/BookContext';
import { useBook } from '../../state/useBook';
import { installMatchMedia } from '../../test/matchMedia';
import { Book } from './Book';

// Real (animated) flips, made fast through the tokens.
beforeAll(() => {
  installMatchMedia(false);
  document.documentElement.style.setProperty('--flip-ms', '30ms');
  document.documentElement.style.setProperty('--jump-gap-ms', '0ms');
});
afterAll(() => {
  document.documentElement.style.removeProperty('--flip-ms');
  document.documentElement.style.removeProperty('--jump-gap-ms');
});

const openCount = spreadCount(book);

function JumpButton({ to }: { to: number }) {
  const { dispatch } = useBook();
  return (
    <button type="button" onClick={() => dispatch({ type: 'JUMP', to })}>
      jump
    </button>
  );
}

function setup(initialView: number, jumpTo = 0) {
  render(
    <BookProvider book={book} initialView={initialView}>
      <Book pageW={200} pageH={283} />
      <JumpButton to={jumpTo} />
    </BookProvider>,
  );
  const el = screen.getByRole('region');
  // Record every view the book rests on, in order.
  const visited: number[] = [];
  const observer = new MutationObserver(() => {
    const v = Number(el.dataset.view);
    if (visited.at(-1) !== v) visited.push(v);
  });
  observer.observe(el, { attributes: true, attributeFilter: ['data-view'] });
  return { el, visited };
}

const settled = (el: HTMLElement, view: number) =>
  waitFor(
    () => {
      expect(el).toHaveAttribute('data-view', String(view));
      expect(el).not.toHaveAttribute('data-flipping');
    },
    { timeout: 3000 },
  );

describe('Book flips', () => {
  it('animates a click flip and only then moves to the next view', async () => {
    const { el } = setup(2);
    fireEvent.pointerDown(screen.getByTestId('hit-right'), { button: 0, isPrimary: true, pointerId: 1 });
    fireEvent.pointerUp(screen.getByTestId('hit-right'), { pointerId: 1 });
    // The flip has started but the book still rests on view 2 until it lands.
    expect(el).toHaveAttribute('data-flipping', 'click');
    expect(el).toHaveAttribute('data-view', '2');
    expect(el.querySelector('[data-live]')).toHaveAttribute('data-leaf', '2');
    await settled(el, 3);
  });

  it('queues exactly one extra flip for quick clicks', async () => {
    const { el, visited } = setup(2);
    act(() => {
      for (let i = 0; i < 5; i++) fireEvent.keyDown(window, { key: 'ArrowRight' });
    });
    await settled(el, 4);
    expect(visited).toEqual([3, 4]);
  });

  it('flips back with the left arrow and the left page', async () => {
    const { el } = setup(5);
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    await settled(el, 4);
    fireEvent.pointerDown(screen.getByTestId('hit-left'), { button: 0, isPrimary: true, pointerId: 2 });
    fireEvent.pointerUp(screen.getByTestId('hit-left'), { pointerId: 2 });
    await settled(el, 3);
  });

  it('animates at most six flips for a far jump, ending on the target', async () => {
    const { el, visited } = setup(1, openCount);
    fireEvent.click(screen.getByRole('button', { name: 'jump' }));
    await settled(el, openCount);
    // Skip instantly to six before the target, then animate the last six flips one by one.
    expect(visited).toEqual([0, 1, 2, 3, 4, 5, 6].map((i) => openCount - 6 + i));
  });

  it('disables the zone that has nothing to flip to', () => {
    setup(openCount + 1);
    expect(screen.getByTestId('hit-right')).not.toHaveAttribute('data-enabled');
    expect(screen.getByTestId('hit-left')).toHaveAttribute('data-enabled');
  });

  it('draws stack edges in proportion to the pages on each side', () => {
    const { el } = setup(1);
    const [left, right] = [...el.querySelectorAll('[data-layers]')];
    expect(Number(left?.getAttribute('data-layers'))).toBeLessThan(
      Number(right?.getAttribute('data-layers')),
    );
  });
});
