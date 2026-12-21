import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { makeArticles } from './mockApi';
import { ArticleList } from '../components/ArticleList';

vi.mock('@tanstack/react-router', () => ({
  Link: ({ children }: { children: ReactNode }) => <a href="#article">{children}</a>,
}));

describe('ArticleList', () => {
  it('shows a message when there are no articles', () => {
    render(<ArticleList articles={[]} />);

    expect(screen.getByText('Nothing found')).toBeInTheDocument();
  });

  it('shows one card for every article', () => {
    const articles = makeArticles(2);

    render(<ArticleList articles={articles} />);

    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText('Mission 1')).toBeInTheDocument();
    expect(screen.getByText('Mission 2')).toBeInTheDocument();
    expect(screen.getAllByRole('link')).toHaveLength(2);
  });
});
