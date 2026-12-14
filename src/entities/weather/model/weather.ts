export type Units = 'metric' | 'imperial';

export interface Weather {
  temp: number;
  code: number;
  fetchedAt: number;
}
