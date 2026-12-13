import { useReducer, useEffect } from 'react';
import { type SearchState, initialSearchState, searchReducer } from '../model/searchReducer';
import { searchCity } from '../api';
import type { SearchParams } from '../model/types';

export const useCitySearch = (params: Pick<SearchParams, 'query'>): SearchState => {
  const [state, dispatch] = useReducer(searchReducer, initialSearchState);

  useEffect(() => {
    if (!params.query) {
      dispatch({ type: 'reset' });
      return;
    }

    const controller = new AbortController();
    const { signal } = controller;

    dispatch({ type: 'search' });

    (async () => {
      const results = await searchCity(params.query, signal);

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
  }, [params]);

  return state;
};
