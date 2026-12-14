import { initialSearchState, searchReducer, type SearchAction } from './searchReducer';

const city = {
  id: 1,
  name: 'Moscow',
  country_code: 'RU',
  country: 'Russia',
  admin1: 'Moscow',
  latitude: 55,
  longitude: 37,
};

describe('searchReducer', () => {
  it('starts in the idle state', () => {
    expect(initialSearchState).toEqual({ status: 'idle' });
  });

  it('switches to loading on search', () => {
    expect(searchReducer(initialSearchState, { type: 'search' })).toEqual({ status: 'loading' });
  });

  it('stores the results on success', () => {
    const state = searchReducer({ status: 'loading' }, { type: 'success', results: [city] });

    expect(state).toEqual({ status: 'success', results: [city] });
  });

  it('stores the error message on error', () => {
    const state = searchReducer({ status: 'loading' }, { type: 'error', error: 'boom' });

    expect(state).toEqual({ status: 'error', error: 'boom' });
  });

  it('resets to idle', () => {
    const state = searchReducer({ status: 'success', results: [city] }, { type: 'reset' });

    expect(state).toEqual({ status: 'idle' });
  });

  it('returns the current state for an unknown action', () => {
    const state = { status: 'loading' as const };
    const nextState = searchReducer(state, { type: 'unknown' } as unknown as SearchAction);

    expect(nextState).toBe(state);
  });
});
