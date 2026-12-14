import type { Units } from '../../../entities/weather';

export interface SearchParams {
  query: string;
  units: Units;
}

export type SearchHandler = (params: SearchParams) => void;
