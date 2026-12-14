import { getHttpStatusErrorMessage } from './getHttpStatusErrorMessage';

describe('getHttpStatusErrorMessage', () => {
  it('returns a rate-limit message for 429', () => {
    expect(getHttpStatusErrorMessage(429)).toBe(
      'Too many requests. Please wait a moment and try again.',
    );
  });

  it('returns a service-unavailable message for server errors', () => {
    expect(getHttpStatusErrorMessage(500)).toBe(
      'The service is temporarily unavailable. Please try again later.',
    );
    expect(getHttpStatusErrorMessage(599)).toBe(
      'The service is temporarily unavailable. Please try again later.',
    );
  });

  it('returns a generic message for any other status', () => {
    expect(getHttpStatusErrorMessage(404)).toBe('Something went wrong. Please try again.');
    expect(getHttpStatusErrorMessage(200)).toBe('Something went wrong. Please try again.');
  });
});
