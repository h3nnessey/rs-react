import { useState } from 'react';

export const ErrorTrigger = () => {
  const [shouldThrow, setShouldThrow] = useState(false);

  if (shouldThrow) {
    throw new Error('Test error triggered from the Error Boundary button');
  }

  return (
    <button type="button" onClick={() => setShouldThrow(true)}>
      Test error boundary
    </button>
  );
};
