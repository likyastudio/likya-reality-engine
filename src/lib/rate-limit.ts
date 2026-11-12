import { HttpError } from "./http";

/**
 * Fixed-window, in-memory rate limiter. Good for a single instance;
 * swap for a shared store (e.g. Redis) when running several.
 */
const buckets = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(key: string, limit: number, windowMs: number): void {
  if (process.env.RATE_LIMIT_DISABLED === "1") return;
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    if (buckets.size > 10_000) for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k);
    return;
  }
  bucket.count++;
  if (bucket.count > limit) {
    const retryAfter = Math.ceil((bucket.resetAt - now) / 1000);
    throw new HttpError(429, "rate_limited", "Too many requests. Please try again shortly.", { retryAfter });
  }
}

export function resetRateLimits(): void {
  buckets.clear();
}
