import type { Coordinates, Status } from '../../../shared';
import type { Units, Weather } from '../../../entities/weather';

export interface SavedLocation extends Coordinates {
  id: string;
  name: string;
  units: Units;
  weather?: Weather;
  status: Status;
  error?: string;
}
