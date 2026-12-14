import { createSavedLocation } from './createSavedLocation';
import type { City } from '../../../entities/city';

const city: City = {
  id: 7,
  name: 'Moscow',
  country_code: 'RU',
  country: 'Russia',
  admin1: 'Moscow',
  latitude: 55,
  longitude: 37,
};

describe('createSavedLocation', () => {
  it('creates a location from a city', () => {
    const location = createSavedLocation(city, 'metric');

    expect(location.id).toBe('7');
    expect(location.name).toBe('Moscow');
    expect(location.latitude).toBe(55);
    expect(location.longitude).toBe(37);
    expect(location.units).toBe('metric');
    expect(location.status).toBe('idle');
    expect(location.weather).toBeUndefined();
  });

  it('keeps the provided weather', () => {
    const weather = { temp: 20, code: 0, fetchedAt: 1 };
    const location = createSavedLocation(city, 'imperial', weather);

    expect(location.units).toBe('imperial');
    expect(location.weather).toEqual(weather);
  });
});
