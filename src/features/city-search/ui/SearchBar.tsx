import type { ChangeEventHandler, SubmitEventHandler } from 'react';
import type { Units } from '../../../entities/weather';
import type { SearchHandler } from '../model';

export interface SearchBarProps {
  query: string;
  units: Units;
  onQueryChange: (query: string) => void;
  onUnitsChange: (units: Units) => void;
  onSearch: SearchHandler;
  disabled: boolean;
}

export const SearchBar = (props: SearchBarProps) => {
  const { query, units, onQueryChange, onUnitsChange, onSearch, disabled } = props;

  const handleSubmit: SubmitEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault();

    onSearch({ query, units });
  };

  const handleUnitsSelect: ChangeEventHandler<HTMLSelectElement> = (event) => {
    const value = event.target.value;

    if (value === 'metric' || value === 'imperial') {
      onUnitsChange(value);
    }
  };

  return (
    <form onSubmit={handleSubmit} id="search_form" className="search-form">
      <label>
        <span>City name</span>
        <input
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          disabled={disabled}
        />
      </label>
      <label>
        <span>Units</span>
        <select onChange={handleUnitsSelect} value={units} disabled={disabled}>
          <option value="metric">Metric</option>
          <option value="imperial">Imperial</option>
        </select>
      </label>
      <button type="submit" disabled={disabled}>
        Search
      </button>
    </form>
  );
};
