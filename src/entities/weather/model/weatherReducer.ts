import { RequestStatus } from '../../../shared';
import type { Weather } from './weather';

export type WeatherState =
  | { status: typeof RequestStatus.Idle }
  | { status: typeof RequestStatus.Loading }
  | { status: typeof RequestStatus.Success; weather: Weather }
  | { status: typeof RequestStatus.Error; error: string };

export type WeatherAction =
  | { type: 'fetch' }
  | { type: 'success'; weather: Weather }
  | { type: 'error'; error: string };

export const initialWeatherState: WeatherState = { status: RequestStatus.Idle };

export const weatherReducer = (state: WeatherState, action: WeatherAction): WeatherState => {
  switch (action.type) {
    case 'fetch':
      return { status: RequestStatus.Loading };
    case 'success':
      return { status: RequestStatus.Success, weather: action.weather };
    case 'error':
      return { status: RequestStatus.Error, error: action.error };
    default: {
      return state;
    }
  }
};
