/**
 * In-memory rate limiter implementation
 * Uses a sliding window approach for accurate rate limiting
 *
 * For production at scale, consider replacing with Redis-based rate limiting
 */

interface RateLimitEntry {
  timestamps: number[];
}

interface RateLimitConfig {
  windowMs: number;  // Time window in milliseconds
  maxRequests: number;  // Maximum requests allowed in the window
}

// In-memory storage for rate limit tracking
// Key format: `${type}:${identifier}` (e.g., "link-creation:user-123" or "redirect:abc123")
const rateLimitStore = new Map<string, RateLimitEntry>();

// Cleanup interval to prevent memory leaks (runs every 5 minutes)
const CLEANUP_INTERVAL_MS = 5 * 60 * 1000;
let cleanupIntervalId: NodeJS.Timeout | null = null;

/**
 * Rate limit configurations for different operations
 */
export const RATE_LIMITS = {
  // Link creation: 10 per minute for free users
  LINK_CREATION: {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 10,
  },
  // Redirects: 1000 per minute per link
  REDIRECT: {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 1000,
  },
  // API requests: 100 per minute per user (general limit)
  API_GENERAL: {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 100,
  },
} as const;

/**
 * Starts the cleanup interval for expired rate limit entries
 */
function startCleanup(): void {
  if (cleanupIntervalId) return;

  cleanupIntervalId = setInterval(() => {
    const now = Date.now();
    const maxWindow = Math.max(
      RATE_LIMITS.LINK_CREATION.windowMs,
      RATE_LIMITS.REDIRECT.windowMs,
      RATE_LIMITS.API_GENERAL.windowMs
    );

    const entries = Array.from(rateLimitStore.entries());
    for (const [key, entry] of entries) {
      // Remove entries that are completely outside any window
      const validTimestamps = entry.timestamps.filter(
        (ts: number) => now - ts < maxWindow
      );

      if (validTimestamps.length === 0) {
        rateLimitStore.delete(key);
      } else {
        entry.timestamps = validTimestamps;
      }
    }
  }, CLEANUP_INTERVAL_MS);

  // Don't prevent Node.js from exiting
  if (cleanupIntervalId.unref) {
    cleanupIntervalId.unref();
  }
}

// Start cleanup on module load
startCleanup();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetInMs: number;
  limit: number;
}

/**
 * Check and apply rate limit for a given identifier
 *
 * @param type - The type of rate limit to apply (from RATE_LIMITS keys)
 * @param identifier - Unique identifier (e.g., user ID, link ID, IP address)
 * @param config - Optional custom rate limit config (overrides default)
 * @returns Rate limit result with allowed status and metadata
 */
export function checkRateLimit(
  type: keyof typeof RATE_LIMITS,
  identifier: string,
  config?: Partial<RateLimitConfig>
): RateLimitResult {
  const { windowMs, maxRequests } = {
    ...RATE_LIMITS[type],
    ...config,
  };

  const key = `${type}:${identifier}`;
  const now = Date.now();
  const windowStart = now - windowMs;

  // Get or create entry
  let entry = rateLimitStore.get(key);
  if (!entry) {
    entry = { timestamps: [] };
    rateLimitStore.set(key, entry);
  }

  // Filter to only timestamps within the current window
  entry.timestamps = entry.timestamps.filter((ts) => ts > windowStart);

  const currentCount = entry.timestamps.length;
  const remaining = Math.max(0, maxRequests - currentCount);

  // Calculate when the oldest request in the window will expire
  const oldestTimestamp = entry.timestamps[0];
  const resetInMs = oldestTimestamp
    ? Math.max(0, oldestTimestamp + windowMs - now)
    : 0;

  if (currentCount >= maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      resetInMs,
      limit: maxRequests,
    };
  }

  // Add current request timestamp
  entry.timestamps.push(now);

  return {
    allowed: true,
    remaining: remaining - 1,
    resetInMs: windowMs,
    limit: maxRequests,
  };
}

/**
 * Get rate limit headers for HTTP response
 */
export function getRateLimitHeaders(result: RateLimitResult): Record<string, string> {
  return {
    "X-RateLimit-Limit": String(result.limit),
    "X-RateLimit-Remaining": String(result.remaining),
    "X-RateLimit-Reset": String(Math.ceil(result.resetInMs / 1000)),
  };
}

/**
 * Reset rate limit for a specific identifier (useful for testing)
 */
export function resetRateLimit(type: keyof typeof RATE_LIMITS, identifier: string): void {
  const key = `${type}:${identifier}`;
  rateLimitStore.delete(key);
}

/**
 * Get current rate limit status without consuming a request
 */
export function getRateLimitStatus(
  type: keyof typeof RATE_LIMITS,
  identifier: string
): RateLimitResult {
  const { windowMs, maxRequests } = RATE_LIMITS[type];

  const key = `${type}:${identifier}`;
  const now = Date.now();
  const windowStart = now - windowMs;

  const entry = rateLimitStore.get(key);
  if (!entry) {
    return {
      allowed: true,
      remaining: maxRequests,
      resetInMs: 0,
      limit: maxRequests,
    };
  }

  const validTimestamps = entry.timestamps.filter((ts) => ts > windowStart);
  const currentCount = validTimestamps.length;
  const remaining = Math.max(0, maxRequests - currentCount);

  const oldestTimestamp = validTimestamps[0];
  const resetInMs = oldestTimestamp
    ? Math.max(0, oldestTimestamp + windowMs - now)
    : 0;

  return {
    allowed: currentCount < maxRequests,
    remaining,
    resetInMs,
    limit: maxRequests,
  };
}
