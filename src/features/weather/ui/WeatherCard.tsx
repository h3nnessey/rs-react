import { RequestStatus } from '../../../shared';
import type { City } from '../../../entities/city';
import {
  formatTemperature,
  getWeatherDescription,
  useWeather,
  type Units,
  type Weather,
} from '../../../entities/weather';

export interface WeatherCardProps {
  units: Units;
  city: City;
  onAdd?: (weather: Weather) => void;
  disabled: boolean;
}

export const WeatherCard = ({ city, units, onAdd, disabled }: WeatherCardProps) => {
  const weather = useWeather(city, units);

  switch (weather.status) {
    case RequestStatus.Idle:
    case RequestStatus.Loading: {
      return <p>Loading weather...</p>;
    }
    case RequestStatus.Error: {
      return <p>{weather.error}</p>;
    }
    case RequestStatus.Success: {
      return (
        <div className="weather-card">
          <h2>{city.name}</h2>
          <p>{formatTemperature(weather.weather.temp, units)}</p>
          <p>{getWeatherDescription(weather.weather.code)}</p>
          {onAdd && (
            <button onClick={() => onAdd(weather.weather)} disabled={disabled}>
              {disabled ? 'In saved' : 'Add to saved'}
            </button>
          )}
        </div>
      );
    }
  }
};
