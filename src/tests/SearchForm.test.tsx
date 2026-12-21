import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SearchForm } from '../components/SearchForm';

describe('SearchForm', () => {
  it('sends the trimmed search text', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();

    render(<SearchForm onSearch={onSearch} onReset={vi.fn()} isLoading={false} />);

    const input = screen.getByRole('textbox');
    await user.type(input, '  moon  ');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(onSearch).toHaveBeenCalledWith('moon');
    expect(input).toHaveValue('moon');
  });

  it('does not search for empty text', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();

    render(<SearchForm onSearch={onSearch} onReset={vi.fn()} isLoading={false} />);

    await user.type(screen.getByRole('textbox'), '   ');
    await user.click(screen.getByRole('button', { name: 'Search' }));
    expect(onSearch).not.toHaveBeenCalled();
  });

  it('clears the input when Reset is clicked', async () => {
    const user = userEvent.setup();
    const onReset = vi.fn();

    render(
      <SearchForm initialValue="mars" onSearch={vi.fn()} onReset={onReset} isLoading={false} />,
    );

    const input = screen.getByRole('textbox');
    expect(input).toHaveValue('mars');

    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(onReset).toHaveBeenCalledOnce();
    expect(input).toHaveValue('');
  });

  it('disables all controls while loading', () => {
    render(<SearchForm onSearch={vi.fn()} onReset={vi.fn()} isLoading />);
    expect(screen.getByRole('textbox')).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Search' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Reset' })).toBeDisabled();
  });
});
