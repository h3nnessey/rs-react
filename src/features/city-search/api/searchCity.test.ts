// oxlint-disable max-lines-per-function
import { searchCity } from './searchCity';

const signal = new AbortController().signal;

const validCity = {
  id: 1,
  name: 'Moscow',
  country_code: 'RU',
  country: 'Russia',
  admin1: 'Moscow',
  latitude: 55,
  longitude: 37,
};

describe('searchCity', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns only valid cities on success', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: () => ({ results: [validCity, { id: 'bad', name: 'Nope' }] }),
      }),
    );

    const result = await searchCity('moscow', signal);

    expect(result).toEqual([validCity]);
  });

  it('encodes the query in the URL', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: () => ({ results: [] }),
    });
    vi.stubGlobal('fetch', fetchMock);

    await searchCity('new york', signal);

    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining('new%20york'), { signal });
  });

  it('returns a status error when the response is not ok', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 429 }));

    const result = await searchCity('moscow', signal);

    expect(result).toEqual({ error: 'Too many requests. Please wait a moment and try again.' });
  });

  it('returns an empty list for unexpected data', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: true, status: 200, json: () => ({ nope: true }) }),
    );

    const result = await searchCity('moscow', signal);

    expect(result).toEqual([]);
  });

  it('returns a generic error when the network fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network')));

    const result = await searchCity('moscow', signal);

    expect(result).toEqual({ error: 'Something went wrong. Please try again.' });
  });
});
