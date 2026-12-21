import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { makeArticles, mockApi } from './mockApi';
import { renderApp } from './renderApp';

const pageInfo = () => {
  return document.querySelector('.page-info');
};

it('redirects from / to the first articles page', async () => {
  mockApi(makeArticles(25));

  const router = renderApp('/');

  await screen.findByText('Mission 1');
  expect(router.state.location.pathname).toBe('/articles');
  expect(router.state.location.search).toEqual({ page: 1 });
  expect(pageInfo()).toHaveTextContent('1 / 3');
  expect(screen.getAllByRole('link', { name: /^Mission \d+/u })).toHaveLength(10);
});

it('uses the next, previous, and jump pagination controls', async () => {
  const user = userEvent.setup();
  mockApi(makeArticles(25));
  const router = renderApp('/articles?page=1');

  await screen.findByText('Mission 1');
  await user.click(screen.getByRole('link', { name: '→' }));
  await screen.findByText('Mission 11');
  expect(router.state.location.search).toEqual({ page: 2 });
  expect(pageInfo()).toHaveTextContent('2 / 3');

  await user.click(screen.getByRole('link', { name: '←' }));
  await screen.findByText('Mission 1');
  expect(router.state.location.search).toEqual({ page: 1 });

  const jumpInput = screen.getByRole('spinbutton');
  await user.clear(jumpInput);
  await user.type(jumpInput, '3');
  await user.click(screen.getByRole('button', { name: '→ page' }));

  await screen.findByText('Mission 21');
  expect(router.state.location.search).toEqual({ page: 3 });
  expect(pageInfo()).toHaveTextContent('3 / 3');
  expect(screen.getByRole('button', { name: '→' })).toBeDisabled();
  expect(screen.getByText('Mission 25')).toBeInTheDocument();
});

it('redirects an out-of-range page to the last page', async () => {
  mockApi(makeArticles(25));

  const router = renderApp('/articles?page=99');

  await screen.findByText('Mission 21');
  await waitFor(() => expect(router.state.location.search).toEqual({ page: 3 }));
  expect(pageInfo()).toHaveTextContent('3 / 3');
});

it('searches from page 2 and resets the search', async () => {
  const user = userEvent.setup();
  mockApi(makeArticles(25));
  const router = renderApp('/articles?page=2');

  await screen.findByText('Mission 11');
  await user.type(screen.getByRole('textbox'), 'Mission 12');
  await user.click(screen.getByRole('button', { name: 'Search' }));

  await waitFor(() => expect(router.state.location.search).toEqual({ q: 'Mission 12', page: 1 }));
  await waitFor(() => expect(pageInfo()).toHaveTextContent('1 / 1'));
  expect(screen.getByText('Mission 12')).toBeInTheDocument();
  expect(screen.queryByText('Mission 11')).not.toBeInTheDocument();
  expect(screen.getByRole('textbox')).toHaveValue('Mission 12');

  await user.click(screen.getByRole('button', { name: 'Reset' }));

  await waitFor(() => expect(router.state.location.search).toEqual({ page: 1 }));
  await waitFor(() => expect(pageInfo()).toHaveTextContent('1 / 3'));
  expect(screen.getByRole('textbox')).toHaveValue('');
  expect(screen.getByText('Mission 10')).toBeInTheDocument();
});

it('opens an article from page 2 and closes it on the same page', async () => {
  const user = userEvent.setup();
  mockApi(makeArticles(25));
  const router = renderApp('/articles?page=2');

  await screen.findByText('Mission 11');
  await user.click(screen.getByRole('link', { name: /^Mission 11/u }));

  expect(await screen.findByRole('heading', { name: 'Mission 11' })).toBeInTheDocument();
  expect(screen.getByText('Summary for mission 11.')).toBeInTheDocument();
  expect(router.state.location.pathname).toBe('/articles/11');
  expect(router.state.location.search).toEqual({ page: 2 });
  expect(pageInfo()).toHaveTextContent('2 / 3');

  await user.click(screen.getByRole('button', { name: 'Close' }));

  await waitFor(() =>
    expect(screen.queryByRole('heading', { name: 'Mission 11' })).not.toBeInTheDocument(),
  );
  expect(router.state.location.pathname).toBe('/articles');
  expect(router.state.location.search).toEqual({ page: 2 });
  expect(screen.getByText('Mission 11')).toBeInTheDocument();
  expect(pageInfo()).toHaveTextContent('2 / 3');
});

it('shows Not found when the article API answers 404', async () => {
  mockApi(makeArticles(3));

  renderApp('/articles/999?page=1');

  expect(await screen.findByRole('heading', { name: 'Not found' })).toBeInTheDocument();
  expect(
    screen.getByText(
      'The page you requested does not exist, or the article may have been removed.',
    ),
  ).toBeInTheDocument();
});

it('shows Not found for an invalid article id', async () => {
  mockApi(makeArticles(3));

  renderApp('/articles/not-a-number');

  expect(await screen.findByRole('heading', { name: 'Not found' })).toBeInTheDocument();
});

it('shows Not found for an unknown path', async () => {
  mockApi(makeArticles(3));

  renderApp('/where-am-i');

  expect(await screen.findByRole('heading', { name: 'Not found' })).toBeInTheDocument();
});

it('shows the About page', async () => {
  renderApp('/about');

  expect(await screen.findByRole('heading', { name: 'About' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'GitHub: h3nnessey' })).toHaveAttribute(
    'href',
    'https://github.com/h3nnessey',
  );
  expect(screen.getByRole('link', { name: 'RS School React course' })).toHaveAttribute(
    'href',
    'https://rs.school/courses/reactjs',
  );
});
