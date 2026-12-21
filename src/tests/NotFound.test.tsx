import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderApp } from './renderApp';

describe('NotFound', () => {
  it('shows the not-found heading and explanation', async () => {
    renderApp('/this-page-does-not-exist');

    expect(await screen.findByRole('heading', { name: 'Not found' })).toBeInTheDocument();
    expect(
      screen.getByText(
        'The page you requested does not exist, or the article may have been removed.',
      ),
    ).toBeInTheDocument();
  });
});
