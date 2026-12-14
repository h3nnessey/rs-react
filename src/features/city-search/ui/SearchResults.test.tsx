import { fireEvent, render, screen } from '@testing-library/react';
import { SearchResults } from './SearchResults';
import type { City } from '../../../entities/city';

const city: City = {
  id: 1,
  name: 'Moscow',
  country_code: 'RU',
  country: 'Russia',
  admin1: 'Moscow',
  latitude: 55,
  longitude: 37,
};

describe('SearchResults', () => {
  it('shows a prompt when idle', () => {
    render(<SearchResults state={{ status: 'idle' }} onCitySelect={vi.fn()} />);

    expect(screen.getByText('Search city first')).toBeInTheDocument();
  });

  it('shows a loading message', () => {
    render(<SearchResults state={{ status: 'loading' }} onCitySelect={vi.fn()} />);

    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('shows an error message', () => {
    render(<SearchResults state={{ status: 'error', error: 'boom' }} onCitySelect={vi.fn()} />);

    expect(screen.getByText('boom')).toBeInTheDocument();
  });

  it('shows results and calls onCitySelect when one is picked', () => {
    const onCitySelect = vi.fn();
    render(
      <SearchResults state={{ status: 'success', results: [city] }} onCitySelect={onCitySelect} />,
    );

    expect(screen.getByText(/Moscow/iu)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'select' }));

    expect(onCitySelect).toHaveBeenCalledWith(city);
  });

  it('shows "Not found" for an empty result list', () => {
    render(<SearchResults state={{ status: 'success', results: [] }} onCitySelect={vi.fn()} />);

    expect(screen.getByText('Not found')).toBeInTheDocument();
  });
});
