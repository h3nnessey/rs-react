import { renderHook, waitFor } from '@testing-library/react';
import { useWeather } from './useWeather';
import { fetchWeather } from '../api';

vi.mock('../api', () => ({ fetchWeather: vi.fn() }));

const coords = { latitude: 55, longitude: 37 };

describe('useWeather', () => {
  beforeEach(() => {
    vi.mocked(fetchWeather).mockReset();
  });

  it('loads the weather successfully', async () => {
    vi.mocked(fetchWeather).mockResolvedValue({ temp: 20, code: 0, fetchedAt: 1 });

    const { result } = renderHook(() => useWeather(coords, 'metric'));

    await waitFor(() => expect(result.current.status).toBe('success'));
    expect(result.current).toEqual({
      status: 'success',
      weather: { temp: 20, code: 0, fetchedAt: 1 },
    });
  });

  it('reports an error', async () => {
    vi.mocked(fetchWeather).mockResolvedValue({ error: 'boom' });

    const { result } = renderHook(() => useWeather(coords, 'metric'));

    await waitFor(() => expect(result.current.status).toBe('error'));
    expect(result.current).toEqual({ status: 'error', error: 'boom' });
  });
});
