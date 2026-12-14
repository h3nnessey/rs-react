import { formatTemperature } from './formatTemperature';

describe('formatTemperature', () => {
  it('formats a metric temperature in Celsius', () => {
    expect(formatTemperature(20, 'metric')).toBe('20 °C');
  });

  it('formats an imperial temperature in Fahrenheit', () => {
    expect(formatTemperature(68, 'imperial')).toBe('68 °F');
  });

  it('rounds the temperature to a whole number', () => {
    expect(formatTemperature(20.4, 'metric')).toBe('20 °C');
    expect(formatTemperature(20.5, 'metric')).toBe('21 °C');
  });
});
