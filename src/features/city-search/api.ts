import type { City } from '../../shared/types';

export const getHttpStatusErrorMessage = (status: number) => {
  if (status === 429) {
    return 'Too many requests. Please wait a moment and try again.';
  }

  if (status >= 500 && status < 600) {
    return 'The search service is temporarily unavailable. Please try again later.';
  }

  return 'Something went wrong. Please try again.';
};

const isCity = (value: unknown): value is City => {
  if (value !== null && typeof value === 'object') {
    return (
      'id' in value &&
      typeof value.id === 'number' &&
      Number.isFinite(value.id) &&
      'admin1' in value &&
      typeof value.admin1 === 'string' &&
      'name' in value &&
      typeof value.name === 'string' &&
      'country' in value &&
      typeof value.country === 'string' &&
      'country_code' in value &&
      typeof value.country_code === 'string' &&
      'latitude' in value &&
      typeof value.latitude === 'number' &&
      Number.isFinite(value.latitude) &&
      'longitude' in value &&
      typeof value.longitude === 'number' &&
      Number.isFinite(value.longitude)
    );
  }

  return false;
};

const isCityResults = (data: unknown): data is { results: unknown[] } => {
  return (
    data !== null && typeof data === 'object' && 'results' in data && Array.isArray(data.results)
  );
};

export const searchCity = async (
  query: string,
  signal: AbortSignal,
): Promise<City[] | { error: string }> => {
  try {
    const res = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
        query,
      )}&count=15&language=en&format=json`,
      { signal },
    );

    if (!res.ok) {
      return { error: getHttpStatusErrorMessage(res.status) };
    }

    const data: unknown = await res.json();

    return isCityResults(data) ? data.results.filter(isCity) : [];
  } catch {
    return { error: 'Something went wrong. Please try again.' };
  }
};
