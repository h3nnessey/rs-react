import { useEffect, useReducer } from 'react';
import type { City, Units } from '../../../shared/types';
import { fetchWeather } from '../api';
import { initialWeatherState, weatherReducer, type WeatherState } from '../model/weatherReducer';

export const useWeather = (city: City, units: Units): WeatherState => {
  const [state, dispatch] = useReducer(weatherReducer, initialWeatherState);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    dispatch({ type: 'fetch' });

    (async () => {
      const result = await fetchWeather(city, units, signal);

      if (signal.aborted) return;

      if ('error' in result) {
        dispatch({ type: 'error', error: result.error });
      } else {
        dispatch({ type: 'success', weather: result });
      }
    })();

    return () => controller.abort();
  }, [city, units]);

  return state;
};
