import type { Coordinates } from '../../../shared';

export interface City extends Coordinates {
  id: number;
  name: string;
  country_code: string;
  country: string;
  admin1: string;
  admin2?: string;
  admin3?: string;
  admin4?: string;
}
