import { fireEvent, render, screen } from '@testing-library/react';
import { ErrorBoundary } from './ErrorBoundary';
import { ErrorFallback } from './ErrorFallback';
import { ErrorTrigger } from './ErrorTrigger';

describe('ErrorBoundary', () => {
  it('renders its children when there is no error', () => {
    render(
      <ErrorBoundary fallback={<div>fallback</div>}>
        <p>hello</p>
      </ErrorBoundary>,
    );

    expect(screen.getByText('hello')).toBeInTheDocument();
  });

  it('renders the fallback when a child throws', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

    render(
      <ErrorBoundary fallback={<div>fallback</div>}>
        <ErrorTrigger />
      </ErrorBoundary>,
    );

    fireEvent.click(screen.getByRole('button', { name: /test error boundary/iu }));

    expect(screen.getByText('fallback')).toBeInTheDocument();

    errorSpy.mockRestore();
    logSpy.mockRestore();
  });
});

describe('ErrorFallback', () => {
  it('renders the alert message', () => {
    render(<ErrorFallback />);

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Something went wrong. Please reload the page.',
    );
  });
});

describe('ErrorTrigger', () => {
  it('renders a button to trigger the error boundary', () => {
    render(<ErrorTrigger />);

    expect(screen.getByRole('button', { name: 'Test error boundary' })).toBeInTheDocument();
  });
});
