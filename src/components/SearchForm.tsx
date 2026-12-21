import { useState, type SubmitEventHandler } from 'react';

interface SearchFormProps {
  initialValue?: string;
  isLoading: boolean;
  onSearch: (query: string) => void;
  onReset: () => void;
}

export const SearchForm = ({
  initialValue = '',
  onSearch,
  onReset,
  isLoading,
}: SearchFormProps) => {
  const [query, setQuery] = useState<string>(initialValue);

  const handleSubmit: SubmitEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault();
    const value = query.trim();

    if (value) {
      onSearch(value);
      setQuery(value);
    }
  };

  const handleReset = () => {
    onReset();
    setQuery('');
  };

  return (
    <form className="search" onSubmit={handleSubmit}>
      <input
        className="input search-input"
        type="text"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        disabled={isLoading}
      />
      <button className="btn" type="submit" disabled={isLoading}>
        Search
      </button>
      <button className="btn" type="button" onClick={handleReset} disabled={isLoading}>
        Reset
      </button>
    </form>
  );
};
