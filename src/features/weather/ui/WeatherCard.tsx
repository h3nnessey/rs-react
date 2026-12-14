import { RequestStatus, type City, type Units } from '../../../shared/types';
import { useWeather } from '../hooks/useWeather';
import { getWeatherDescription } from '../lib/weather';

export interface WeatherCardProps {
  units: Units;
  city: City;
}

export const WeatherCard = ({ city, units }: WeatherCardProps) => {
  const result = useWeather(city, units);

  switch (result.status) {
    case RequestStatus.Idle:
    case RequestStatus.Loading: {
      return <p>Loading weather...</p>;
    }
    case RequestStatus.Error: {
      return <p>{result.error}</p>;
    }
    case RequestStatus.Success: {
      return (
        <div>
          <h2>{city.name}</h2>
          <p>
            {Math.round(result.weather.temp)} {units === 'metric' ? '°C' : '°F'}
          </p>
          <p>{getWeatherDescription(result.weather.code)}</p>
        </div>
      );
    }
  }
};
