import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ArticleDetails } from '../components/ArticleDetails';
import { makeArticle } from './mockApi';

describe('ArticleDetails', () => {
  it('shows the article and calls onClose', async () => {
    const user = userEvent.setup();
    const article = makeArticle(3);
    const onClose = vi.fn();

    render(<ArticleDetails article={article} onClose={onClose} />);

    expect(screen.getByRole('heading', { name: article.title })).toBeInTheDocument();
    expect(screen.getByText(article.summary)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: article.title })).toHaveAttribute(
      'src',
      article.image_url,
    );

    const sourceLink = screen.getByRole('link', { name: /Open source/u });
    expect(sourceLink).toHaveAttribute('href', article.url);
    expect(sourceLink).toHaveAttribute('target', '_blank');

    await user.click(screen.getByRole('button', { name: 'Close' }));

    expect(onClose).toHaveBeenCalledOnce();
  });
});
