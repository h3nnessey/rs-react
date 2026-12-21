import type { ReactNode } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { Pagination } from '../components/Pagination';

vi.mock('@tanstack/react-router', () => ({
  Link: ({ children }: { children: ReactNode }) => <a href="#page">{children}</a>,
}));

it('disables Previous on the first page', () => {
  render(
    <Pagination page={1} totalPages={3} lastPage={3} isLoading={false} onPageChange={vi.fn()} />,
  );

  expect(screen.getByRole('button', { name: '←' })).toBeDisabled();
  expect(screen.getByRole('link', { name: '→' })).toBeInTheDocument();
  expect(screen.getByText('1', { selector: '.page-info b' }).parentElement).toHaveTextContent(
    '1 / 3',
  );
});

it('shows links for the previous and next pages', () => {
  render(
    <Pagination page={2} totalPages={3} lastPage={3} isLoading={false} onPageChange={vi.fn()} />,
  );

  expect(screen.getByRole('link', { name: '←' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: '→' })).toBeInTheDocument();
});

it('sends the page from the jump form', async () => {
  const user = userEvent.setup();
  const onPageChange = vi.fn();

  render(
    <Pagination
      page={2}
      totalPages={3}
      lastPage={3}
      isLoading={false}
      onPageChange={onPageChange}
    />,
  );

  const input = screen.getByRole('spinbutton');
  const button = screen.getByRole('button', { name: '→ page' });

  expect(input).toHaveValue(2);

  await user.clear(input);
  await user.click(button);
  expect(onPageChange).not.toHaveBeenCalled();

  await user.type(input, '3');
  await user.click(button);
  expect(onPageChange).toHaveBeenCalledWith(3);
});

it('keeps a jump inside the allowed page range', () => {
  const onPageChange = vi.fn();

  render(
    <Pagination
      page={2}
      totalPages={3}
      lastPage={3}
      isLoading={false}
      onPageChange={onPageChange}
    />,
  );

  const input = screen.getByRole('spinbutton');
  const form = input.closest('form');
  if (!form) {
    throw new Error('Jump form was not found');
  }

  fireEvent.change(input, { target: { value: '0' } });
  fireEvent.submit(form);
  expect(onPageChange).toHaveBeenCalledWith(1);

  fireEvent.change(input, { target: { value: '99' } });
  fireEvent.submit(form);
  expect(onPageChange).toHaveBeenCalledWith(3);

  fireEvent.change(input, { target: { value: '1e999' } });
  fireEvent.submit(form);
  expect(onPageChange).toHaveBeenCalledTimes(2);
});

it('disables Next on the last page', () => {
  render(
    <Pagination page={3} totalPages={3} lastPage={3} isLoading={false} onPageChange={vi.fn()} />,
  );

  expect(screen.getByRole('link', { name: '←' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: '→' })).toBeDisabled();
  expect(screen.getByRole('button', { name: '→ page' })).toBeEnabled();
});

it('explains when the API has more pages than the app can open', () => {
  render(
    <Pagination
      page={1}
      totalPages={1002}
      lastPage={1001}
      isLoading={false}
      onPageChange={vi.fn()}
    />,
  );

  expect(
    screen.getByText(
      'API limit: only the first 1001 of 1002 pages are available (offsets above 10000 are rejected).',
    ),
  ).toBeInTheDocument();
});

it('handles an empty result without a page count', () => {
  render(
    <Pagination page={1} totalPages={0} lastPage={0} isLoading={false} onPageChange={vi.fn()} />,
  );

  expect(screen.getByRole('button', { name: '←' })).toBeDisabled();
  expect(screen.getByRole('button', { name: '→' })).toBeDisabled();
  expect(screen.getByRole('button', { name: '→ page' })).toBeDisabled();
  expect(screen.getByText('1', { selector: '.page-info b' }).parentElement).toHaveTextContent(
    '1 / …',
  );
});
