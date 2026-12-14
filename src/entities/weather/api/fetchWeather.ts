import { getHttpStatusErrorMessage, type Coordinates } from '../../../shared';
import type { Units, Weather } from '../model';

const isCurrentWeather = (
  value: unknown,
): value is { current: { temperature_2m: number; weather_code: number } } => {
  if (value === null || typeof value !== 'object' || !('current' in value)) {
    return false;
  }

  const current = value.current;

  return (
    current !== null &&
    typeof current === 'object' &&
    'temperature_2m' in current &&
    typeof current.temperature_2m === 'number' &&
    Number.isFinite(current.temperature_2m) &&
    'weather_code' in current &&
    typeof current.weather_code === 'number' &&
    Number.isFinite(current.weather_code)
  );
};

export const fetchWeather = async (
  { latitude, longitude }: Coordinates,
  units: Units,
  signal: AbortSignal,
): Promise<Weather | { error: string }> => {
  try {
    const temperatureUnit = units === 'imperial' ? '&temperature_unit=fahrenheit' : '';

    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}` +
        `&longitude=${longitude}&current=temperature_2m,weather_code&timezone=auto` +
        temperatureUnit,
      { signal },
    );

    if (!res.ok) {
      return { error: getHttpStatusErrorMessage(res.status) };
    }

    const data: unknown = await res.json();

    if (!isCurrentWeather(data)) {
      return { error: 'Something went wrong. Please try again.' };
    }

    return {
      temp: data.current.temperature_2m,
      code: data.current.weather_code,
      fetchedAt: Date.now(),
    };
  } catch {
    return { error: 'Something went wrong. Please try again.' };
  }
};
