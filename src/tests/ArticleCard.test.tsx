import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ArticleCard } from '../components/ArticleCard';
import { makeArticle } from './mockApi';

vi.mock('@tanstack/react-router', () => ({
  Link: ({ children }: { children: ReactNode }) => <a href="#article">{children}</a>,
}));

describe('ArticleCard', () => {
  it('shows the title, image, and news site', () => {
    const article = makeArticle(4);

    render(<ArticleCard article={article} />);

    expect(screen.getByText(article.title)).toBeInTheDocument();
    expect(screen.getByText(new RegExp(article.news_site, 'u'))).toBeInTheDocument();
    expect(screen.getByRole('img', { name: article.title })).toHaveAttribute(
      'src',
      article.image_url,
    );
    expect(screen.getByRole('link')).toHaveAttribute('href', '#article');
  });
});
