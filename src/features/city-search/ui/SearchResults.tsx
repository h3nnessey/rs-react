import { RequestStatus } from '../../../shared';
import { getCityFullAdmin, type City } from '../../../entities/city';
import type { SearchState } from '../model';

export interface SearchResultsProps {
  state: SearchState;
  onCitySelect: (city: City) => void;
}

export const SearchResults = ({ state, onCitySelect }: SearchResultsProps) => {
  switch (state.status) {
    case RequestStatus.Idle: {
      return <p>Search city first</p>;
    }
    case RequestStatus.Loading: {
      return <p>Loading...</p>;
    }
    case RequestStatus.Error: {
      return <p>{state.error}</p>;
    }
    case RequestStatus.Success: {
      return state.results.length > 0 ? (
        <ul className="results">
          {state.results.map((city) => (
            <li key={city.id}>
              <img
                alt={city.country}
                src={`https://hatscripts.github.io/circle-flags/flags/${city.country_code.toLowerCase()}.svg`}
                width="16"
              />
              {`${getCityFullAdmin(city)}`}
              <button onClick={() => onCitySelect(city)}>select</button>
            </li>
          ))}
        </ul>
      ) : (
        <p>Not found</p>
      );
    }
  }
};
