// Adds custom jest-dom matchers (toBeInTheDocument, toHaveTextContent, ...) to Vitest's expect.
import '@testing-library/jest-dom/vitest';

// jsdom does not implement scrollTo, but TanStack Router calls it after navigation.
window.scrollTo = () => {};
