import type { City } from '../../../shared/types';

export type SearchState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; results: City[] }
  | { status: 'error'; error: string };

export type SearchAction =
  | { type: 'search' }
  | { type: 'success'; results: City[] }
  | { type: 'error'; error: string }
  | { type: 'reset' };

export const initialSearchState: SearchState = { status: 'idle' };

export const searchReducer = (state: SearchState, action: SearchAction): SearchState => {
  switch (action.type) {
    case 'search':
      return { status: 'loading' };
    case 'success':
      return { status: 'success', results: action.results };
    case 'error':
      return { status: 'error', error: action.error };
    case 'reset':
      return { status: 'idle' };
    default: {
      return state;
    }
  }
};
