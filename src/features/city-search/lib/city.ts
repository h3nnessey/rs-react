import type { City } from '../../../shared/types';

const isNonEmpty = (value?: string): value is string => Boolean(value?.trim());

export const getCityFullAdmin = (city: City): string => {
  const levels = [city.admin4, city.admin3, city.admin2, city.admin1, city.country].filter(
    (value) => isNonEmpty(value),
  );

  const deduplicated = levels.filter((part) => part !== city.name && !part.includes(city.name));

  return [city.name, ...new Set(deduplicated)].join(', ') || city.name;
};
