import { renderHook, waitFor } from '@testing-library/react';
import { useCitySearch } from './useCitySearch';
import { searchCity } from '../api';

vi.mock('../api', () => ({ searchCity: vi.fn() }));

const city = {
  id: 1,
  name: 'Moscow',
  country_code: 'RU',
  country: 'Russia',
  admin1: 'Moscow',
  latitude: 55,
  longitude: 37,
};

const emptyRequest = { query: '', units: 'metric' as const };
const moscowRequest = { query: 'moscow', units: 'metric' as const };

describe('useCitySearch', () => {
  beforeEach(() => {
    vi.mocked(searchCity).mockReset();
  });

  it('stays idle for an empty query', () => {
    const { result } = renderHook(() => useCitySearch(emptyRequest));

    expect(result.current.status).toBe('idle');
  });

  it('loads the results successfully', async () => {
    vi.mocked(searchCity).mockResolvedValue([city]);

    const { result } = renderHook(() => useCitySearch(moscowRequest));

    await waitFor(() => expect(result.current.status).toBe('success'));
    expect(result.current).toEqual({ status: 'success', results: [city] });
  });

  it('reports an error', async () => {
    vi.mocked(searchCity).mockResolvedValue({ error: 'boom' });

    const { result } = renderHook(() => useCitySearch(moscowRequest));

    await waitFor(() => expect(result.current.status).toBe('error'));
    expect(result.current).toEqual({ status: 'error', error: 'boom' });
  });
});
