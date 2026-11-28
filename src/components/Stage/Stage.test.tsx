import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Stage } from './Stage';

describe('Stage', () => {
  it('renders a labelled main landmark', () => {
    render(<Stage aria-label="head in the clouds, vol. 01" />);
    expect(screen.getByRole('main', { name: 'head in the clouds, vol. 01' })).toBeInTheDocument();
  });
});
