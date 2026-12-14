import { RequestStatus } from '../../../shared';
import type { SavedLocation } from '../model';

export const restoreSavedLocations = (locations: SavedLocation[]) =>
  locations.map((location) => {
    if (location.status === RequestStatus.Idle || location.status === RequestStatus.Success) {
      return location;
    }

    return {
      ...location,
      status: location.weather ? RequestStatus.Success : RequestStatus.Idle,
      error: undefined,
    };
  });
