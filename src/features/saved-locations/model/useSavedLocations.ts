// oxlint-disable max-lines-per-function
import { useEffect, useReducer, useRef } from 'react';
import { RequestStatus, useLocalStorage } from '../../../shared';
import type { City } from '../../../entities/city';
import { fetchWeather, type Units, type Weather } from '../../../entities/weather';
import { initialSavedLocationsState, savedLocationsReducer } from './savedLocationsReducer';
import { createSavedLocation, restoreSavedLocations } from '../lib';

export const useSavedLocations = () => {
  const [persistedLocations, setPersistedLocations] = useLocalStorage(
    'saved-locations_h3',
    initialSavedLocationsState,
  );

  const [locations, dispatch] = useReducer(
    savedLocationsReducer,
    persistedLocations,
    restoreSavedLocations,
  );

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
      if (location.status !== RequestStatus.Loading || controllers.has(location.id)) {
        continue;
      }

      const controller = new AbortController();

      controllers.set(location.id, controller);

      (async () => {
        const weather = await fetchWeather(location, location.units, controller.signal);

        if (controllers.get(location.id) === controller) {
          controllers.delete(location.id);
        }

        if (controller.signal.aborted) {
          return;
        }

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

  useEffect(() => {
    setPersistedLocations(locations);
  }, [locations, setPersistedLocations]);

  return {
    locations,
    addLocation: (city: City, units: Units, weather?: Weather) => {
      const location = locations.find((loc) => loc.id === city.id.toString());

      if (!location) {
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
