import { useState, type ChangeEventHandler, type SubmitEventHandler } from 'react';
import type { Units } from '../../../shared/types';
import type { SearchHandler } from '../model/types';

export interface SearchBarProps {
  defaultValue: { query: string; units: Units };
  onSearch: SearchHandler;
  disabled: boolean;
}

export const SearchBar = ({ defaultValue, onSearch, disabled }: SearchBarProps) => {
  const [query, setQuery] = useState<string>(defaultValue.query);
  const [units, setUnits] = useState<Units>(defaultValue.units);

  const handleSubmit: SubmitEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault();

    onSearch({ query, units });
  };

  const handleUnitsSelect: ChangeEventHandler<HTMLSelectElement> = (event) => {
    const value = event.target.value;

    if (value === 'metric' || value === 'imperial') {
      setUnits(value);
    }
  };

  return (
    <form onSubmit={handleSubmit} data-testid="search_form">
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        disabled={disabled}
      />
      <select name="weather_units" onChange={handleUnitsSelect} value={units} disabled={disabled}>
        <option value="metric">metric</option>
        <option value="imperial">imperial</option>
      </select>
      <button type="submit" disabled={disabled}>
        search
      </button>
    </form>
  );
};
