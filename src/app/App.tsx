import { useState } from 'react';
import type { City } from '../entities/city';
import {
  SearchBar,
  SearchResults,
  useCitySearch,
  type SearchHandler,
  type SearchParams,
} from '../features/city-search';
import { WeatherCard } from '../features/weather';
import { SavedLocations, useSavedLocations } from '../features/saved-locations';
import type { Weather } from '../entities/weather';
import { RequestStatus } from '../shared';
import { ErrorBoundary, ErrorFallback, ErrorTrigger } from './providers';

const initialSearchParams: SearchParams = {
  query: '',
  units: 'metric',
};

export const App = () => {
  const [searchFields, setSearchFields] = useState<SearchParams>(initialSearchParams);
  const [request, setRequest] = useState<SearchParams>(initialSearchParams);
  const [selectedCity, setSelectedCity] = useState<City | null>(null);

  const { locations, addLocation, removeLocation, refetchLocation } = useSavedLocations();
  const search = useCitySearch(request);

  const handleSearch: SearchHandler = (params) => {
    setRequest({ ...params });
    setSelectedCity(null);
  };

  const handleAdd = (weather: Weather) => {
    if (!selectedCity) return;

    addLocation(selectedCity, request.units, weather);
  };

  return (
    <div className="app">
      <div className="app-main">
        <ErrorBoundary fallback={<ErrorFallback />}>
          <h1>Weather Dashboard</h1>
          <ErrorTrigger />
        </ErrorBoundary>
        <SearchBar
          query={searchFields.query}
          units={searchFields.units}
          onQueryChange={(query) => setSearchFields((current) => ({ ...current, query }))}
          onUnitsChange={(units) => setSearchFields((current) => ({ ...current, units }))}
          onSearch={handleSearch}
          disabled={search.status === RequestStatus.Loading}
        />
        {selectedCity ? (
          <WeatherCard
            city={selectedCity}
            units={request.units}
            onAdd={handleAdd}
            disabled={locations.some((location) => location.id === selectedCity.id.toString())}
          />
        ) : (
          <SearchResults state={search} onCitySelect={setSelectedCity} />
        )}
      </div>
      <SavedLocations locations={locations} onRemove={removeLocation} onRefetch={refetchLocation} />
    </div>
  );
};
