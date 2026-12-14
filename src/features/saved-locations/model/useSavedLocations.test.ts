import { act, renderHook, waitFor } from '@testing-library/react';
import { useSavedLocations } from './useSavedLocations';
import { fetchWeather } from '../../../entities/weather';
import type { City } from '../../../entities/city';

vi.mock('../../../entities/weather', () => ({ fetchWeather: vi.fn() }));

const city: City = {
  id: 1,
  name: 'Moscow',
  country_code: 'RU',
  country: 'Russia',
  admin1: 'Moscow',
  latitude: 55,
  longitude: 37,
};

describe('useSavedLocations', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.mocked(fetchWeather).mockReset();
  });

  it('adds and removes a location', () => {
    const { result } = renderHook(() => useSavedLocations());

    act(() => {
      result.current.addLocation(city, 'metric');
    });
    expect(result.current.locations).toHaveLength(1);
    expect(result.current.locations[0].name).toBe('Moscow');

    act(() => {
      result.current.removeLocation('1');
    });
    expect(result.current.locations).toHaveLength(0);
  });

  it('does not add the same location twice', () => {
    const { result } = renderHook(() => useSavedLocations());

    act(() => {
      result.current.addLocation(city, 'metric');
    });
    act(() => {
      result.current.addLocation(city, 'metric');
    });

    expect(result.current.locations).toHaveLength(1);
  });

  it('refetches a location successfully', async () => {
    vi.mocked(fetchWeather).mockResolvedValue({ temp: 20, code: 0, fetchedAt: 1 });

    const { result } = renderHook(() => useSavedLocations());

    act(() => {
      result.current.addLocation(city, 'metric');
    });
    act(() => {
      result.current.refetchLocation('1');
    });

    await waitFor(() => expect(result.current.locations[0].status).toBe('success'));
    expect(result.current.locations[0].weather).toEqual({ temp: 20, code: 0, fetchedAt: 1 });
  });
});
