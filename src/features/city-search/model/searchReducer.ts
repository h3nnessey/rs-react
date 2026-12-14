import { RequestStatus } from '../../../shared';
import type { City } from '../../../entities/city';

export type SearchState =
  | { status: typeof RequestStatus.Idle }
  | { status: typeof RequestStatus.Loading }
  | { status: typeof RequestStatus.Success; results: City[] }
  | { status: typeof RequestStatus.Error; error: string };

export type SearchAction =
  | { type: 'search' }
  | { type: 'success'; results: City[] }
  | { type: 'error'; error: string }
  | { type: 'reset' };

export const initialSearchState: SearchState = { status: 'idle' };

export const searchReducer = (state: SearchState, action: SearchAction): SearchState => {
  switch (action.type) {
    case 'search':
      return { status: RequestStatus.Loading };
    case 'success':
      return { status: RequestStatus.Success, results: action.results };
    case 'error':
      return { status: RequestStatus.Error, error: action.error };
    case 'reset':
      return { status: RequestStatus.Idle };
    default: {
      return state;
    }
  }
};
