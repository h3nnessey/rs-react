import { useState } from 'react';
import type { City } from '../shared/types';
import { useCitySearch } from '../features/city-search/hooks/useCitySearch';
import { SearchBar } from '../features/city-search/ui/SearchBar';
import { WeatherCard } from '../features/weather/ui/WeatherCard';
import { SearchResults } from '../features/city-search/ui/SearchResults';
import type { SearchHandler, SearchParams } from '../features/city-search/model/types';

const initialSearchParams: SearchParams = {
  query: '',
  units: 'metric',
};

export const App = () => {
  const [searchFields, setSearchFields] = useState<SearchParams>(initialSearchParams);
  const [request, setRequest] = useState<SearchParams>(initialSearchParams);
  const [selectedCity, setSelectedCity] = useState<City | null>(null);

  const search = useCitySearch(request);

  const handleSearch: SearchHandler = (params) => {
    setRequest({ ...params });
    setSelectedCity(null);
  };

  return (
    <>
      <h1>Weather App</h1>
      <SearchBar
        query={searchFields.query}
        units={searchFields.units}
        onQueryChange={(query) => setSearchFields((current) => ({ ...current, query }))}
        onUnitsChange={(units) => setSearchFields((current) => ({ ...current, units }))}
        onSearch={handleSearch}
        disabled={search.status === 'loading'}
      />
      {selectedCity ? (
        <WeatherCard city={selectedCity} units={request.units} />
      ) : (
        <SearchResults state={search} onCitySelect={setSelectedCity} />
      )}
    </>
  );
};
