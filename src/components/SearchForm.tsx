import { useState, type SubmitEventHandler } from 'react';

interface SearchFormProps {
  onSearch: (query: string) => void;
  onReset: () => void;
}

export const SearchForm = ({ onSearch, onReset }: SearchFormProps) => {
  const [query, setQuery] = useState<string>('');

  const handleSubmit: SubmitEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault();
    const value = query.trim();

    if (value) {
      onSearch(value);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input type="text" value={query} onChange={(event) => setQuery(event.target.value)} />
      <button type="submit">Search</button>
      <button type="button" onClick={onReset}>
        Reset
      </button>
    </form>
  );
};
