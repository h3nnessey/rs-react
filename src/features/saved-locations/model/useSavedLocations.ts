// oxlint-disable max-lines-per-function
import { useEffect, useReducer, useRef } from 'react';
import { RequestStatus } from '../../../shared';
import type { City } from '../../../entities/city';
import { fetchWeather, type Units, type Weather } from '../../../entities/weather';
import { initialSavedLocationsState, savedLocationsReducer } from './savedLocationsReducer';
import { createSavedLocation } from '../lib';

export const useSavedLocations = () => {
  const [locations, dispatch] = useReducer(savedLocationsReducer, initialSavedLocationsState);
  const pendingRequests = useRef(new Map<string, AbortController>());

  useEffect(() => {
    const controllers = pendingRequests.current;
    const locationIds = new Set(locations.map((location) => location.id));

    for (const [id, controller] of controllers) {
      if (!locationIds.has(id)) {
        controller.abort();
        controllers.delete(id);
      }
    }

    for (const location of locations) {
      if (location.status !== RequestStatus.Loading || controllers.has(location.id)) continue;

      const controller = new AbortController();

      controllers.set(location.id, controller);

      (async () => {
        const weather = await fetchWeather(location, location.units, controller.signal);

        if (controllers.get(location.id) === controller) controllers.delete(location.id);

        if (controller.signal.aborted) return;

        if ('error' in weather) {
          dispatch({ type: 'error', id: location.id, error: weather.error });
        } else {
          dispatch({ type: 'success', id: location.id, weather });
        }
      })();
    }
  }, [locations]);

  useEffect(() => {
    const controllers = pendingRequests.current;

    return () => {
      Array.from(controllers.values()).forEach((controller) => controller.abort());
      controllers.clear();
    };
  }, []);

  return {
    locations,
    addLocation: (city: City, units: Units, weather?: Weather) => {
      const index = locations.findIndex((location) => location.id === city.id.toString());

      if (index === -1) {
        dispatch({ type: 'add', location: createSavedLocation(city, units, weather) });
      }
    },
    removeLocation: (id: string) => {
      dispatch({ type: 'remove', id });
    },
    refetchLocation: (id: string) => {
      dispatch({ type: 'refetch', id });
    },
  };
};
