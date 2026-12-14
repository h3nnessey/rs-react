import { useEffect, useReducer } from 'react';
import type { Coordinates } from '../../../shared';
import { fetchWeather } from '../api';
import { initialWeatherState, weatherReducer, type WeatherState } from './weatherReducer';
import type { Units } from './weather';

export const useWeather = (coordinates: Coordinates, units: Units): WeatherState => {
  const [state, dispatch] = useReducer(weatherReducer, initialWeatherState);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    dispatch({ type: 'fetch' });

    (async () => {
      const result = await fetchWeather(coordinates, units, signal);

      if (signal.aborted) return;

      if ('error' in result) {
        dispatch({ type: 'error', error: result.error });
      } else {
        dispatch({ type: 'success', weather: result });
      }
    })();

    return () => controller.abort();
  }, [coordinates, units]);

  return state;
};
