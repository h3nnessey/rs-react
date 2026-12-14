import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { App } from './App';
import { searchCity } from '../features/city-search/api';
import { fetchWeather } from '../entities/weather/api';

vi.mock('../features/city-search/api', () => ({ searchCity: vi.fn() }));
vi.mock('../entities/weather/api', () => ({ fetchWeather: vi.fn() }));

const city = {
  id: 1,
  name: 'Moscow',
  country_code: 'RU',
  country: 'Russia',
  admin1: 'Moscow',
  latitude: 55,
  longitude: 37,
};

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.mocked(searchCity).mockReset();
    vi.mocked(fetchWeather).mockReset();
  });

  it('renders the starting heading', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: /weather dashboard/iu })).toBeInTheDocument();
  });

  it('shows the initial empty state', () => {
    render(<App />);

    expect(screen.getByText('Search city first')).toBeInTheDocument();
    expect(screen.getByText('No saved locations yet')).toBeInTheDocument();
  });

  it('searches a city, shows its weather and saves it', async () => {
    vi.mocked(searchCity).mockResolvedValue([city]);
    vi.mocked(fetchWeather).mockResolvedValue({ temp: 20, code: 0, fetchedAt: 1 });

    render(<App />);

    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'moscow' } });
    fireEvent.submit(screen.getByRole('searchbox').closest('form')!);

    await waitFor(() => expect(screen.getByRole('button', { name: 'select' })).toBeInTheDocument());

    fireEvent.click(screen.getByRole('button', { name: 'select' }));

    await waitFor(() => expect(screen.getByText('20 °C')).toBeInTheDocument());

    fireEvent.click(screen.getByRole('button', { name: 'Add to saved' }));

    expect(screen.getByRole('button', { name: 'In saved' })).toBeInTheDocument();
  });
});
