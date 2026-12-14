import type { Units } from '../model';

export const formatTemperature = (temp: number, units: Units): string => {
  return `${Math.round(temp)} ${units === 'metric' ? '°C' : '°F'}`;
};
