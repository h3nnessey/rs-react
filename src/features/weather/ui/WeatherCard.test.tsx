// oxlint-disable max-lines-per-function
import { fireEvent, render, screen } from '@testing-library/react';
import { WeatherCard } from './WeatherCard';
import { useWeather } from '../../../entities/weather';
import type { City } from '../../../entities/city';

vi.mock('../../../entities/weather', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../../entities/weather')>();
  return { ...actual, useWeather: vi.fn() };
});

const city: City = {
  id: 1,
  name: 'Moscow',
  country_code: 'RU',
  country: 'Russia',
  admin1: 'Moscow',
  latitude: 55,
  longitude: 37,
};

const weather = { temp: 20, code: 0, fetchedAt: 1 };

describe('WeatherCard', () => {
  beforeEach(() => {
    vi.mocked(useWeather).mockReset();
  });

  it('shows a loading message when idle or loading', () => {
    vi.mocked(useWeather).mockReturnValue({ status: 'loading' });

    render(<WeatherCard city={city} units="metric" disabled={false} />);

    expect(screen.getByText('Loading weather...')).toBeInTheDocument();
  });

  it('shows an error message', () => {
    vi.mocked(useWeather).mockReturnValue({ status: 'error', error: 'boom' });

    render(<WeatherCard city={city} units="metric" disabled={false} />);

    expect(screen.getByText('boom')).toBeInTheDocument();
  });

  it('shows the weather and calls onAdd', () => {
    vi.mocked(useWeather).mockReturnValue({ status: 'success', weather });
    const onAdd = vi.fn();

    render(<WeatherCard city={city} units="metric" onAdd={onAdd} disabled={false} />);

    expect(screen.getByText('Moscow')).toBeInTheDocument();
    expect(screen.getByText('20 °C')).toBeInTheDocument();
    expect(screen.getByText('Clear sky')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Add to saved' }));

    expect(onAdd).toHaveBeenCalledWith(weather);
  });

  it('shows "In saved" and disables the button when disabled', () => {
    vi.mocked(useWeather).mockReturnValue({ status: 'success', weather });

    render(<WeatherCard city={city} units="metric" onAdd={vi.fn()} disabled />);

    expect(screen.getByRole('button', { name: 'In saved' })).toBeDisabled();
  });

  it('does not render the add button when onAdd is missing', () => {
    vi.mocked(useWeather).mockReturnValue({ status: 'success', weather });

    render(<WeatherCard city={city} units="metric" disabled={false} />);

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
