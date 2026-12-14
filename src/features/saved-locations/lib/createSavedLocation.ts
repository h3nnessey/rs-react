import { RequestStatus } from '../../../shared';
import type { City } from '../../../entities/city';
import type { Units, Weather } from '../../../entities/weather';
import type { SavedLocation } from '../model';

export const createSavedLocation = (city: City, units: Units, weather?: Weather): SavedLocation => {
  return {
    id: city.id.toString(),
    name: city.name,
    latitude: city.latitude,
    longitude: city.longitude,
    units,
    weather,
    status: RequestStatus.Idle,
  };
};
