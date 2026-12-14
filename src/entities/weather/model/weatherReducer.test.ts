import { initialWeatherState, weatherReducer, type WeatherAction } from './weatherReducer';

const weather = { temp: 20, code: 0, fetchedAt: 123 };

describe('weatherReducer', () => {
  it('starts in the idle state', () => {
    expect(initialWeatherState).toEqual({ status: 'idle' });
  });

  it('switches to loading on fetch', () => {
    expect(weatherReducer(initialWeatherState, { type: 'fetch' })).toEqual({ status: 'loading' });
  });

  it('stores the weather on success', () => {
    const state = weatherReducer({ status: 'loading' }, { type: 'success', weather });

    expect(state).toEqual({ status: 'success', weather });
  });

  it('stores the error message on error', () => {
    const state = weatherReducer({ status: 'loading' }, { type: 'error', error: 'boom' });

    expect(state).toEqual({ status: 'error', error: 'boom' });
  });

  it('returns the current state for an unknown action', () => {
    const state = { status: 'loading' as const };
    const nextState = weatherReducer(state, { type: 'unknown' } as unknown as WeatherAction);

    expect(nextState).toBe(state);
  });
});
