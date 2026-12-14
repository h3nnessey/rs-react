import { getCityFullAdmin } from './getCityFullAdmin';
import type { City } from '../model';

const makeCity = (overrides: Partial<City> = {}): City => ({
  id: 1,
  name: 'Moscow',
  country_code: 'RU',
  country: 'Russia',
  admin1: 'Moscow',
  latitude: 55.75,
  longitude: 37.61,
  ...overrides,
});

describe('getCityFullAdmin', () => {
  it('joins the city name with its admin parts', () => {
    const city = makeCity({ admin1: 'Central Federal District' });
    expect(getCityFullAdmin(city)).toBe('Moscow, Central Federal District, Russia');
  });

  it('skips admin parts that are empty or equal to the city name', () => {
    const city = makeCity({ admin1: 'Moscow', admin2: '', admin3: undefined, admin4: ' ' });
    expect(getCityFullAdmin(city)).toBe('Moscow, Russia');
  });

  it('skips admin parts that already contain the city name', () => {
    const city = makeCity({ admin1: 'Moscow Oblast' });
    expect(getCityFullAdmin(city)).toBe('Moscow, Russia');
  });

  it('removes duplicated admin parts', () => {
    const city = makeCity({ admin1: 'Russia', country: 'Russia' });
    expect(getCityFullAdmin(city)).toBe('Moscow, Russia');
  });

  it('falls back to the city name when there are no admin parts', () => {
    const city = makeCity({ name: '', admin1: '', country: '' });
    expect(getCityFullAdmin(city)).toBe('');
  });
});
