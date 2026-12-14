import { useReducer, useEffect } from 'react';
import { type SearchState, initialSearchState, searchReducer } from './searchReducer';
import type { SearchParams } from './types';
import { searchCity } from '../api';

export const useCitySearch = (request: SearchParams): SearchState => {
  const [state, dispatch] = useReducer(searchReducer, initialSearchState);

  useEffect(() => {
    const { query } = request;

    if (!query) {
      dispatch({ type: 'reset' });
      return;
    }

    const controller = new AbortController();
    const { signal } = controller;

    dispatch({ type: 'search' });

    (async () => {
      const results = await searchCity(query, signal);

      if (signal.aborted) return;

      if (Array.isArray(results)) {
        dispatch({ type: 'success', results });
      } else {
        dispatch({
          type: 'error',
          error: results.error,
        });
      }
    })();

    return () => controller.abort();
  }, [request]);

  return state;
};
