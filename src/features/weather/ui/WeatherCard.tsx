import type { City, Units } from '../../../shared/types';

export interface WeatherCardProps {
  units: Units;
  city: City;
}

export const WeatherCard = ({ city, units }: WeatherCardProps) => {
  return (
    <div>
      current weather for {city.name} with {units} units
    </div>
  );
};
