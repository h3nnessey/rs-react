export const getHttpStatusErrorMessage = (status: number) => {
  if (status === 429) {
    return 'Too many requests. Please wait a moment and try again.';
  }

  if (status >= 500 && status < 600) {
    return 'The service is temporarily unavailable. Please try again later.';
  }

  return 'Something went wrong. Please try again.';
};
