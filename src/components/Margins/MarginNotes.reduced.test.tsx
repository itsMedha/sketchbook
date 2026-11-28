import { render, screen, waitFor } from '@testing-library/react';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { installMatchMedia } from '../../test/matchMedia';
import { MarginNotes } from './MarginNotes';
import { MarginsContext } from './marginsContext';

// Motion reads the reduced-motion preference once per module, so this lives in its own file.
beforeAll(() => installMatchMedia(true));

describe('MarginNotes with reduced motion', () => {
  it('shows the text at once and is done straight away', async () => {
    const markDone = vi.fn();
    render(
      <MarginsContext.Provider value={{ doneKey: null, markDone }}>
        <MarginNotes notes={{ drawing: 'plain text' }} doneKey="view-1" />
      </MarginsContext.Provider>,
    );
    expect(screen.getByText('plain text').tagName).toBe('SPAN');
    expect(document.querySelector('[aria-hidden] span span')).toBeNull();
    await waitFor(() => expect(markDone).toHaveBeenCalledWith('view-1'));
  });
});
