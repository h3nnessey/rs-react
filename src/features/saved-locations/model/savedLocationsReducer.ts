import { RequestStatus } from '../../../shared';
import type { Weather } from '../../../entities/weather';
import type { SavedLocation } from './savedLocation';

export type SavedLocationsState = SavedLocation[];

export type SavedLocationsAction =
  | { type: 'add'; location: SavedLocation }
  | { type: 'remove'; id: string }
  | { type: 'refetch'; id: string }
  | { type: 'success'; id: string; weather: Weather }
  | { type: 'error'; id: string; error: string };

export const initialSavedLocationsState: SavedLocationsState = [];

const updateLocation = (
  state: SavedLocationsState,
  id: string,
  changes: Partial<SavedLocation>,
): SavedLocationsState => {
  const index = state.findIndex((location) => location.id === id);

  if (index === -1) return state;

  return state.map((location, currentIndex) =>
    currentIndex === index ? { ...location, ...changes } : location,
  );
};

export const savedLocationsReducer = (
  state: SavedLocationsState,
  action: SavedLocationsAction,
): SavedLocationsState => {
  switch (action.type) {
    case 'add':
      return [...state, action.location];
    case 'remove':
      return state.filter((location) => location.id !== action.id);
    case 'refetch':
      return updateLocation(state, action.id, {
        status: RequestStatus.Loading,
        error: undefined,
      });
    case 'success':
      return updateLocation(state, action.id, {
        status: RequestStatus.Success,
        weather: action.weather,
        error: undefined,
      });
    case 'error':
      return updateLocation(state, action.id, {
        status: RequestStatus.Error,
        error: action.error,
      });
    default:
      return state;
  }
};
