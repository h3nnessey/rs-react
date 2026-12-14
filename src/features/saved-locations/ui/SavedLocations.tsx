import { RequestStatus } from '../../../shared';
import { formatTemperature, getWeatherDescription } from '../../../entities/weather';
import type { SavedLocation } from '../model';

export interface SavedLocationsProps {
  locations: SavedLocation[];
  onRemove: (id: string) => void;
  onRefetch: (id: string) => void;
}

export const SavedLocations = ({ locations, onRemove, onRefetch }: SavedLocationsProps) => {
  return (
    <aside className="saved-locations">
      <h2>Saved locations</h2>
      {locations.length === 0 ? (
        <p>No saved locations yet</p>
      ) : (
        <ul>
          {locations.map((location) => (
            <li key={location.id}>
              <h3>{location.name}</h3>
              {location.weather ? (
                <p>
                  {formatTemperature(location.weather.temp, location.units)},{' '}
                  {getWeatherDescription(location.weather.code)}
                </p>
              ) : (
                <p>No weather yet</p>
              )}
              {location.status === RequestStatus.Loading && <p>Loading...</p>}
              {location.status === RequestStatus.Error && <p>{location.error}</p>}
              <div className="actions">
                <button
                  onClick={() => onRefetch(location.id)}
                  disabled={location.status === RequestStatus.Loading}
                >
                  Refetch
                </button>
                <button onClick={() => onRemove(location.id)}>Remove</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
};
