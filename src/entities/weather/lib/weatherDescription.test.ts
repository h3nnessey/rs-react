import { getWeatherDescription, weatherDescriptions } from './weatherDescription';

describe('getWeatherDescription', () => {
  it('returns a description for a known code', () => {
    expect(getWeatherDescription(0)).toBe('Clear sky');
    expect(getWeatherDescription(61)).toBe('Slight rain');
    expect(getWeatherDescription(99)).toBe('Thunderstorm with heavy hail');
  });

  it('returns "Unknown weather" for an unknown code', () => {
    expect(getWeatherDescription(999)).toBe('Unknown weather');
    expect(getWeatherDescription(-1)).toBe('Unknown weather');
  });

  it('has a description for every defined code', () => {
    for (const code of Object.keys(weatherDescriptions)) {
      expect(getWeatherDescription(Number(code))).not.toBe('Unknown weather');
    }
  });
});
