import { fireEvent, render, screen } from '@testing-library/react';
import { useRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { nextFocusIndex, useFocusTrap } from './useFocusTrap';

describe('nextFocusIndex', () => {
  it('moves forward and wraps', () => {
    expect(nextFocusIndex(0, 3, false)).toBe(1);
    expect(nextFocusIndex(2, 3, false)).toBe(0);
  });

  it('moves backward and wraps', () => {
    expect(nextFocusIndex(0, 3, true)).toBe(2);
  });

  it('starts at an end when focus is outside', () => {
    expect(nextFocusIndex(-1, 3, false)).toBe(0);
    expect(nextFocusIndex(-1, 3, true)).toBe(2);
    expect(nextFocusIndex(0, 0, false)).toBe(-1);
  });
});

function Trap({ onEscape }: { onEscape: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, {
    initial: '[data-start]',
    returnTo: () => document.querySelector<HTMLElement>('[data-opener]'),
    onEscape,
  });
  return (
    <div ref={ref}>
      <button type="button">one</button>
      <button type="button" data-start>
        two
      </button>
      <button type="button">three</button>
    </div>
  );
}

function Harness({ onEscape }: { onEscape: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" data-opener onClick={() => setOpen(true)}>
        open
      </button>
      <button type="button" onClick={() => setOpen(false)}>
        shut
      </button>
      {open && <Trap onEscape={onEscape} />}
    </>
  );
}

describe('useFocusTrap', () => {
  it('focuses the initial element, cycles Tab inside, handles Esc, and returns focus', () => {
    const onEscape = vi.fn();
    render(<Harness onEscape={onEscape} />);
    fireEvent.click(screen.getByText('open'));
    expect(screen.getByText('two')).toHaveFocus();

    fireEvent.keyDown(document, { key: 'Tab' });
    expect(screen.getByText('three')).toHaveFocus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(screen.getByText('one')).toHaveFocus();
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(screen.getByText('three')).toHaveFocus();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onEscape).toHaveBeenCalledOnce();

    fireEvent.click(screen.getByText('shut'));
    expect(screen.getByText('open')).toHaveFocus();
  });
});
