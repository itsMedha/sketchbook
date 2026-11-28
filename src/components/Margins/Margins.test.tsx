import { act, render, screen, waitFor } from '@testing-library/react';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { book } from '../../content/book';
import { BookProvider } from '../../state/BookContext';
import { useBook } from '../../state/useBook';
import { installMatchMedia } from '../../test/matchMedia';
import { GalleryLabel } from './GalleryLabel';
import { MarginNotes } from './MarginNotes';
import { MarginsContext } from './marginsContext';
import { LeftMargin, RightMargin } from './Margins';
import { MarginsProvider } from './MarginsProvider';

beforeAll(() => {
  installMatchMedia(false);
  document.documentElement.style.setProperty('--writeon-char-ms', '1ms');
  document.documentElement.style.setProperty('--margin-out-ms', '1ms');
  document.documentElement.style.setProperty('--panel-ms', '1ms');
});
afterAll(() => {
  for (const t of ['--writeon-char-ms', '--margin-out-ms', '--panel-ms'])
    document.documentElement.style.removeProperty(t);
});

describe('MarginNotes', () => {
  it('renders only the notes that exist, in order', () => {
    render(<MarginNotes notes={{ redo: 'the thumb', drawing: 'hands' }} doneKey="k" />);
    const items = screen.getAllByRole('listitem');
    expect(items.map((li) => li.getAttribute('data-note'))).toEqual(['drawing', 'redo']);
  });

  it('gives screen readers the whole note while the letters write on', () => {
    render(<MarginNotes notes={{ learned: 'knuckles are boxes' }} doneKey="k" />);
    // One copy for assistive tech, the animated letters hidden from it.
    expect(screen.getByText('knuckles are boxes')).toBeInTheDocument();
    expect(document.querySelectorAll('[aria-hidden] span span').length).toBeGreaterThan(5);
  });

  it('reports when the write-on has finished', async () => {
    const markDone = vi.fn();
    render(
      <MarginsContext.Provider value={{ doneKey: null, markDone }}>
        <MarginNotes notes={{ drawing: 'abc', redo: 'de' }} doneKey="view-3" />
      </MarginsContext.Provider>,
    );
    expect(markDone).not.toHaveBeenCalled();
    await waitFor(() => expect(markDone).toHaveBeenCalledWith('view-3'));
  });
});

describe('GalleryLabel', () => {
  it('hides rows that are missing', () => {
    render(<GalleryLabel label={{ title: 'Nap', medium: 'brush pen', where: 'stairs' }} />);
    expect(screen.getByText('medium')).toBeInTheDocument();
    expect(screen.getByText('where')).toBeInTheDocument();
    expect(screen.queryByText('time')).toBeNull();
    expect(screen.queryByText('sip')).toBeNull();
  });

  it('shows the title only when compact', () => {
    render(<GalleryLabel label={{ title: 'Rooftops', medium: 'ink' }} compact />);
    expect(screen.getByText('Rooftops')).toBeInTheDocument();
    expect(screen.queryByText('medium')).toBeNull();
  });
});

describe('margins and flips', () => {
  let dispatchRef: ReturnType<typeof useBook>['dispatch'] | null = null;
  function Grab() {
    dispatchRef = useBook().dispatch;
    return null;
  }

  it('empty out while a flip runs and fill in once it lands', async () => {
    render(
      <BookProvider book={book} initialView={1}>
        <MarginsProvider>
          <Grab />
          <LeftMargin />
          <RightMargin />
        </MarginsProvider>
      </BookProvider>,
    );
    const first = book.spreads[0];
    expect(await screen.findByText(first?.notes?.drawing ?? '')).toBeInTheDocument();

    act(() => dispatchRef?.({ type: 'FLIP_START', dir: 'fwd', source: 'click' }));
    await waitFor(() => expect(screen.getByTestId('margin-left')).toBeEmptyDOMElement());
    expect(screen.getByTestId('margin-right')).toBeEmptyDOMElement();

    act(() => dispatchRef?.({ type: 'FLIP_END', committed: true }));
    const second = book.spreads[1];
    expect(await screen.findByText(second?.notes?.drawing ?? '')).toBeInTheDocument();
    expect(await screen.findByText(second?.label?.title ?? '')).toBeInTheDocument();
  });

  it('keep the old notes while a page is being dragged', async () => {
    render(
      <BookProvider book={book} initialView={1}>
        <MarginsProvider>
          <Grab />
          <LeftMargin />
        </MarginsProvider>
      </BookProvider>,
    );
    const note = book.spreads[0]?.notes?.drawing ?? '';
    expect(await screen.findByText(note)).toBeInTheDocument();
    act(() => dispatchRef?.({ type: 'FLIP_START', dir: 'fwd', source: 'drag' }));
    expect(screen.getByText(note)).toBeInTheDocument();
    // A cancelled drag changes nothing.
    act(() => dispatchRef?.({ type: 'FLIP_END', committed: false }));
    expect(screen.getByText(note)).toBeInTheDocument();
  });
});
