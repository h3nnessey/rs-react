// oxlint-disable max-lines-per-function
import { fireEvent, render, screen } from '@testing-library/react';
import { SearchBar, type SearchBarProps } from './SearchBar';

const makeProps = (overrides: Partial<SearchBarProps> = {}): SearchBarProps => ({
  query: '',
  units: 'metric',
  onQueryChange: vi.fn(),
  onUnitsChange: vi.fn(),
  onSearch: vi.fn(),
  disabled: false,
  ...overrides,
});

describe('SearchBar', () => {
  it('renders the input, units select and search button', () => {
    render(<SearchBar {...makeProps()} />);

    expect(screen.getByRole('searchbox')).toBeInTheDocument();
    expect(screen.getByRole('combobox')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Search' })).toBeInTheDocument();
  });

  it('calls onQueryChange when typing', () => {
    const onQueryChange = vi.fn();
    render(<SearchBar {...makeProps({ onQueryChange })} />);

    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'moscow' } });

    expect(onQueryChange).toHaveBeenCalledWith('moscow');
  });

  it('calls onUnitsChange when selecting a unit', () => {
    const onUnitsChange = vi.fn();
    render(<SearchBar {...makeProps({ onUnitsChange })} />);

    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'imperial' } });

    expect(onUnitsChange).toHaveBeenCalledWith('imperial');
  });

  it('ignores an invalid unit value', () => {
    const onUnitsChange = vi.fn();
    render(<SearchBar {...makeProps({ onUnitsChange })} />);

    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'kelvin' } });

    expect(onUnitsChange).not.toHaveBeenCalled();
  });

  it('calls onSearch with the query and units on submit', () => {
    const onSearch = vi.fn();
    const { container } = render(
      <SearchBar {...makeProps({ query: 'moscow', units: 'imperial', onSearch })} />,
    );

    fireEvent.submit(container.querySelector('form')!);

    expect(onSearch).toHaveBeenCalledWith({ query: 'moscow', units: 'imperial' });
  });

  it('disables the controls when disabled', () => {
    render(<SearchBar {...makeProps({ disabled: true })} />);

    expect(screen.getByRole('searchbox')).toBeDisabled();
    expect(screen.getByRole('combobox')).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Search' })).toBeDisabled();
  });
});
