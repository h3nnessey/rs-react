export const RequestStatus = {
  Idle: 'idle',
  Loading: 'loading',
  Success: 'success',
  Error: 'error',
} as const;

export type Status = (typeof RequestStatus)[keyof typeof RequestStatus];
