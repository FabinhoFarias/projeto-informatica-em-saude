export interface LoginAttemptStatus {
  allowed: boolean;
  retryAfterSeconds: number;
}

export type MaybePromise<T> = T | Promise<T>;

/** Port para contador de falhas; pode ser substituído por Redis/WAF compartilhado. */
export interface LoginAttemptStore {
  status(key: string, now?: number): MaybePromise<LoginAttemptStatus>;
  recordFailure(key: string, now?: number): MaybePromise<void>;
  clear(key: string): MaybePromise<void>;
}
