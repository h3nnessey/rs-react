// oxlint-disable max-lines-per-function
import { savedLocationsReducer, type SavedLocationsAction } from './savedLocationsReducer';
import type { SavedLocation } from './savedLocation';

const weather = { temp: 20, code: 0, fetchedAt: 1 };

const makeLocation = (overrides: Partial<SavedLocation> = {}): SavedLocation => ({
  id: '1',
  name: 'Moscow',
  latitude: 55,
  longitude: 37,
  units: 'metric',
  status: 'idle',
  ...overrides,
});

describe('savedLocationsReducer', () => {
  it('adds a location to the end of the list', () => {
    const state = savedLocationsReducer([], { type: 'add', location: makeLocation() });

    expect(state).toEqual([makeLocation()]);
  });

  it('removes a location by id', () => {
    const location = makeLocation();
    const state = savedLocationsReducer([location], { type: 'remove', id: '1' });

    expect(state).toEqual([]);
  });

  it('starts refetching a location', () => {
    const location = makeLocation({ error: 'old error' });
    const [updated] = savedLocationsReducer([location], { type: 'refetch', id: '1' });

    expect(updated.status).toBe('loading');
    expect(updated.error).toBeUndefined();
  });

  it('saves the weather on success', () => {
    const location = makeLocation({ status: 'loading' });
    const [updated] = savedLocationsReducer([location], { type: 'success', id: '1', weather });

    expect(updated.status).toBe('success');
    expect(updated.weather).toEqual(weather);
    expect(updated.error).toBeUndefined();
  });

  it('saves the error on error', () => {
    const location = makeLocation({ status: 'loading' });
    const [updated] = savedLocationsReducer([location], { type: 'error', id: '1', error: 'boom' });

    expect(updated.status).toBe('error');
    expect(updated.error).toBe('boom');
  });

  it('keeps the state when the location id is unknown', () => {
    const location = makeLocation();
    const state = [location];

    expect(savedLocationsReducer(state, { type: 'refetch', id: '999' })).toBe(state);
    expect(savedLocationsReducer(state, { type: 'success', id: '999', weather })).toBe(state);
    expect(savedLocationsReducer(state, { type: 'error', id: '999', error: 'boom' })).toBe(state);
  });

  it('returns the current state for an unknown action', () => {
    const state = [makeLocation()];
    const nextState = savedLocationsReducer(state, {
      type: 'unknown',
    } as unknown as SavedLocationsAction);

    expect(nextState).toBe(state);
  });
});
