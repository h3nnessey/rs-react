export type Units = 'metric' | 'imperial';

type Status = 'idle' | 'loading' | 'success' | 'error';
export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: { tempC: number; code: number; fetchedAt: number };
  status: Status;
  error?: string;
}

export interface City {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country_code: string;
  country: string;
  admin1: string;
  admin2?: string;
  admin3?: string;
  admin4?: string;
}
