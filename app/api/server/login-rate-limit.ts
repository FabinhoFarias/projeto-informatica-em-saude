import crypto from "node:crypto";
import type {
  LoginAttemptStatus,
  LoginAttemptStore,
} from "../../../backend/application/ports/login-attempt-store";

const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;
const BASE_LOCKOUT_MS = 15 * 60 * 1000;
const MAX_LOCKOUT_MS = 24 * 60 * 60 * 1000;
const STRIKE_DECAY_MS = 30 * 24 * 60 * 60 * 1000;
const MAX_TRACKED_KEYS = 10_000;

type AttemptEntry = {
  count: number;
  windowStartedAt: number;
  blockedUntil: number;
  strikes: number;
  lastFailureAt: number;
};

/** Armazenamento somente para desenvolvimento, testes e demonstração local. */
export class InMemoryLoginAttemptStore implements LoginAttemptStore {
  private readonly attempts = new Map<string, AttemptEntry>();

  status(key: string, now = Date.now()): LoginAttemptStatus {
    this.removeExpired(now);
    const entry = this.attempts.get(key);
    if (!entry || entry.blockedUntil <= now) {
      return { allowed: true, retryAfterSeconds: 0 };
    }
    return {
      retryAfterSeconds: Math.max(
        1,
        Math.ceil((entry.blockedUntil - now) / 1000),
      ),
      allowed: false,
    };
  }

  recordFailure(key: string, now = Date.now()) {
    this.removeExpired(now);
    if (!this.attempts.has(key) && this.attempts.size >= MAX_TRACKED_KEYS) {
      const oldest = this.attempts.keys().next().value as string | undefined;
      if (oldest) this.attempts.delete(oldest);
    }
    const entry = this.attempts.get(key);
    if (entry) {
      if (now - entry.lastFailureAt > STRIKE_DECAY_MS) entry.strikes = 0;
      if (now - entry.windowStartedAt >= WINDOW_MS) {
        entry.count = 0;
        entry.windowStartedAt = now;
      }
      entry.count += 1;
      entry.lastFailureAt = now;
      if (entry.count >= MAX_ATTEMPTS) {
        const lockoutMs = Math.min(
          BASE_LOCKOUT_MS * 2 ** entry.strikes,
          MAX_LOCKOUT_MS,
        );
        entry.strikes += 1;
        entry.count = 0;
        entry.windowStartedAt = now + lockoutMs;
        entry.blockedUntil = now + lockoutMs;
      }
      return;
    }
    this.attempts.set(key, {
      count: 1,
      windowStartedAt: now,
      blockedUntil: 0,
      strikes: 0,
      lastFailureAt: now,
    });
  }

  clear(key: string) {
    this.attempts.delete(key);
  }

  clearAll() {
    this.attempts.clear();
  }

  private removeExpired(now: number) {
    for (const [key, entry] of this.attempts) {
      if (now - entry.lastFailureAt > STRIKE_DECAY_MS)
        this.attempts.delete(key);
    }
  }
}

export const memoryLoginAttemptStore = new InMemoryLoginAttemptStore();

export function loginClientKey(headers: { get(name: string): string | null }) {
  const ip =
    headers.get("x-real-ip") ??
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown";
  return loginClientKeyFromAddress(ip);
}

export function loginClientKeyFromAddress(ip: string | undefined) {
  // O identificador em memória é derivado para evitar guardar IPs em claro.
  return crypto
    .createHash("sha256")
    .update(ip || "unknown")
    .digest("hex");
}

// Wrappers preservados para o BFF demo e para os testes legados. A rota também
// exporta uma factory que aceita um LoginAttemptStore compartilhado.
export function loginRateLimitStatus(key: string, now = Date.now()) {
  return memoryLoginAttemptStore.status(key, now);
}

export function recordFailedLogin(key: string, now = Date.now()) {
  return memoryLoginAttemptStore.recordFailure(key, now);
}

export function clearFailedLogins(key: string) {
  return memoryLoginAttemptStore.clear(key);
}

export function resetLoginRateLimitForTests() {
  memoryLoginAttemptStore.clearAll();
}
