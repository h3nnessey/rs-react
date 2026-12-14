// oxlint-disable max-lines-per-function
import { fetchWeather } from './fetchWeather';

const coords = { latitude: 55, longitude: 37 };
const signal = new AbortController().signal;

describe('fetchWeather', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns the weather on success', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: () => ({ current: { temperature_2m: 20.3, weather_code: 1 } }),
      }),
    );

    const result = await fetchWeather(coords, 'metric', signal);

    expect(result).toEqual({ temp: 20.3, code: 1, fetchedAt: expect.any(Number) });
  });

  it('adds the fahrenheit unit for imperial', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: () => ({ current: { temperature_2m: 68, weather_code: 0 } }),
    });
    vi.stubGlobal('fetch', fetchMock);

    await fetchWeather(coords, 'imperial', signal);

    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining('temperature_unit=fahrenheit'), {
      signal,
    });
  });

  it('returns a status error when the response is not ok', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500 }));

    const result = await fetchWeather(coords, 'metric', signal);

    expect(result).toEqual({
      error: 'The service is temporarily unavailable. Please try again later.',
    });
  });

  it('returns a generic error when the data has no current block', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: true, status: 200, json: () => ({ nope: true }) }),
    );

    const result = await fetchWeather(coords, 'metric', signal);

    expect(result).toEqual({ error: 'Something went wrong. Please try again.' });
  });

  it('returns a generic error when the temperature is not a number', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: () => ({ current: { temperature_2m: 'warm', weather_code: 1 } }),
      }),
    );

    const result = await fetchWeather(coords, 'metric', signal);

    expect(result).toEqual({ error: 'Something went wrong. Please try again.' });
  });

  it('returns a generic error when the weather code is not finite', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: () => ({ current: { temperature_2m: 20, weather_code: Number.NaN } }),
      }),
    );

    const result = await fetchWeather(coords, 'metric', signal);

    expect(result).toEqual({ error: 'Something went wrong. Please try again.' });
  });

  it('returns a generic error when the network fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network')));

    const result = await fetchWeather(coords, 'metric', signal);

    expect(result).toEqual({ error: 'Something went wrong. Please try again.' });
  });
});
