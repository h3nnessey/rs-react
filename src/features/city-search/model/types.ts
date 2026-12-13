import type { Units } from '../../../shared/types';

export interface SearchParams {
  query: string;
  units: Units;
}

export type SearchHandler = (params: SearchParams) => void;
