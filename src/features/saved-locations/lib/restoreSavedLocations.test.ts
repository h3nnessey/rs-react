import { restoreSavedLocations } from './restoreSavedLocations';
import type { SavedLocation } from '../model';

const weather = { temp: 1, code: 0, fetchedAt: 1 };

const makeLocation = (overrides: Partial<SavedLocation> = {}): SavedLocation => ({
  id: '1',
  name: 'Moscow',
  latitude: 55,
  longitude: 37,
  units: 'metric',
  status: 'idle',
  ...overrides,
});

describe('restoreSavedLocations', () => {
  it('keeps idle and success locations unchanged', () => {
    const locations = [
      makeLocation({ status: 'idle' }),
      makeLocation({ id: '2', status: 'success', weather }),
    ];

    expect(restoreSavedLocations(locations)).toEqual(locations);
  });

  it('restores a loading location with weather to success', () => {
    const location = makeLocation({ status: 'loading', weather, error: 'boom' });
    const [restored] = restoreSavedLocations([location]);

    expect(restored.status).toBe('success');
    expect(restored.weather).toEqual(weather);
    expect(restored.error).toBeUndefined();
  });

  it('restores a loading location without weather to idle', () => {
    const location = makeLocation({ status: 'loading' });
    const [restored] = restoreSavedLocations([location]);

    expect(restored.status).toBe('idle');
    expect(restored.error).toBeUndefined();
  });

  it('restores an error location with weather to success', () => {
    const location = makeLocation({ status: 'error', weather, error: 'boom' });
    const [restored] = restoreSavedLocations([location]);

    expect(restored.status).toBe('success');
    expect(restored.weather).toEqual(weather);
    expect(restored.error).toBeUndefined();
  });

  it('restores an error location without weather to idle', () => {
    const location = makeLocation({ status: 'error', error: 'boom' });
    const [restored] = restoreSavedLocations([location]);

    expect(restored.status).toBe('idle');
    expect(restored.error).toBeUndefined();
  });
});
