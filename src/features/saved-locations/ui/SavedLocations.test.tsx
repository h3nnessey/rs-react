// oxlint-disable max-lines-per-function
import { fireEvent, render, screen } from '@testing-library/react';
import { SavedLocations } from './SavedLocations';
import type { SavedLocation } from '../model';

const makeLocation = (overrides: Partial<SavedLocation> = {}): SavedLocation => ({
  id: '1',
  name: 'Moscow',
  latitude: 55,
  longitude: 37,
  units: 'metric',
  status: 'idle',
  ...overrides,
});

describe('SavedLocations', () => {
  it('shows a message when there are no locations', () => {
    render(<SavedLocations locations={[]} onRemove={vi.fn()} onRefetch={vi.fn()} />);

    expect(screen.getByText('No saved locations yet')).toBeInTheDocument();
  });

  it('renders each location with its weather', () => {
    const location = makeLocation({ weather: { temp: 20, code: 0, fetchedAt: 1 } });

    render(<SavedLocations locations={[location]} onRemove={vi.fn()} onRefetch={vi.fn()} />);

    expect(screen.getByText('Moscow')).toBeInTheDocument();
    expect(screen.getByText(/20 °C/iu)).toBeInTheDocument();
    expect(screen.getByText(/Clear sky/iu)).toBeInTheDocument();
  });

  it('shows "No weather yet" when weather is missing', () => {
    render(<SavedLocations locations={[makeLocation()]} onRemove={vi.fn()} onRefetch={vi.fn()} />);

    expect(screen.getByText('No weather yet')).toBeInTheDocument();
  });

  it('shows a loading state and disables refetch', () => {
    render(
      <SavedLocations
        locations={[makeLocation({ status: 'loading' })]}
        onRemove={vi.fn()}
        onRefetch={vi.fn()}
      />,
    );

    expect(screen.getByText('Loading...')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Refetch' })).toBeDisabled();
  });

  it('shows an error message', () => {
    render(
      <SavedLocations
        locations={[makeLocation({ status: 'error', error: 'boom' })]}
        onRemove={vi.fn()}
        onRefetch={vi.fn()}
      />,
    );

    expect(screen.getByText('boom')).toBeInTheDocument();
  });

  it('calls onRefetch and onRemove with the location id', () => {
    const onRemove = vi.fn();
    const onRefetch = vi.fn();

    render(
      <SavedLocations locations={[makeLocation()]} onRemove={onRemove} onRefetch={onRefetch} />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Refetch' }));
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));

    expect(onRefetch).toHaveBeenCalledWith('1');
    expect(onRemove).toHaveBeenCalledWith('1');
  });
});
