import { useState } from 'react';
import type { Units, City } from '../shared/types';
import { useCitySearch } from '../features/city-search/hooks/useCitySearch';
import { SearchBar } from '../features/city-search/ui/SearchBar';
import { WeatherCard } from '../features/weather/ui/WeatherCard';
import { SearchResults } from '../features/city-search/ui/SearchResults';
import type { SearchHandler, SearchParams } from '../features/city-search/model/types';

const searchInitialValue: SearchParams = {
  query: '',
  units: 'metric',
};

export const App = () => {
  const [citySearchParams, setCitySearchParams] = useState<Pick<SearchParams, 'query'>>({
    query: searchInitialValue.query,
  });
  const [units, setUnits] = useState<Units>(searchInitialValue.units);
  const [selectedCity, setSelectedCity] = useState<City | null>(null);

  const search = useCitySearch(citySearchParams);

  const handleSearch: SearchHandler = (p) => {
    setSelectedCity(null);
    setCitySearchParams({ query: p.query });
    setUnits(p.units);
  };

  return (
    <>
      <SearchBar
        onSearch={handleSearch}
        disabled={search.status === 'loading'}
        defaultValue={searchInitialValue}
      />
      {selectedCity ? (
        <WeatherCard city={selectedCity} units={units} />
      ) : (
        <SearchResults state={search} onCitySelect={setSelectedCity} />
      )}
    </>
  );
};
