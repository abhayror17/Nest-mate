/**
 * Rate limiter for API endpoints.
 *
 * Uses Vercel KV / Upstash Redis REST when configured. Local development falls
 * back to an in-memory limiter so the app still runs without cloud services.
 */
const rateMap = new Map<string, { count: number; resetAt: number }>();

const WINDOW_MS = 60_000; // 1 minute
const MAX_REQUESTS = 10;

type RateLimitResult =
  | { allowed: true }
  | { allowed: false; status: 429 | 503; message: string };

type UpstashResponse = Array<{ result?: unknown; error?: string }>;

const redisUrl = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const redisToken = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;

function checkMemoryRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = rateMap.get(key);

  if (!entry || now > entry.resetAt) {
    rateMap.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (entry.count >= maxRequests) return false;
  entry.count++;
  return true;
}

async function checkRedisRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number,
): Promise<RateLimitResult> {
  if (!redisUrl || !redisToken) {
    if (process.env.NODE_ENV === "production") {
      return {
        allowed: false,
        status: 503,
        message: "Rate limiter is not configured.",
      };
    }

    return checkMemoryRateLimit(key, maxRequests, windowMs)
      ? { allowed: true }
      : { allowed: false, status: 429, message: "Too many requests. Please slow down." };
  }

  const response = await fetch(`${redisUrl.replace(/\/$/, "")}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${redisToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify([
      ["INCR", key],
      ["EXPIRE", key, Math.ceil(windowMs / 1000)],
    ]),
  });

  if (!response.ok) {
    return {
      allowed: false,
      status: 503,
      message: "Rate limiter is unavailable.",
    };
  }

  const data = (await response.json()) as UpstashResponse;
  const count = Number(data[0]?.result);

  if (!Number.isFinite(count)) {
    return {
      allowed: false,
      status: 503,
      message: "Rate limiter returned an invalid response.",
    };
  }

  return count <= maxRequests
    ? { allowed: true }
    : { allowed: false, status: 429, message: "Too many requests. Please slow down." };
}

export function checkRateLimit(
  key: string,
  maxRequests = MAX_REQUESTS,
  windowMs = WINDOW_MS,
): Promise<RateLimitResult> {
  return checkRedisRateLimit(key, maxRequests, windowMs);
}

/** Extract a reasonable client key from the request */
export function getClientKey(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anonymous";
}
