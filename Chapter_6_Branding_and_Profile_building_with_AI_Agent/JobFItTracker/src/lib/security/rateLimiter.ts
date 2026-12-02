import crypto from "crypto";

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
  remaining: number;
}

const LOGIN_EMAIL_MAX_FAILURES = 5;
const LOGIN_EMAIL_BASE_WINDOW_SEC = 15 * 60; // 15 minutes
const LOGIN_IP_MAX_FAILURES = 20;
const LOGIN_IP_WINDOW_SEC = 15 * 60;

const SIGNUP_EMAIL_MAX = 3;
const SIGNUP_EMAIL_WINDOW_SEC = 60 * 60; // 1 hour
const SIGNUP_IP_MAX = 10;
const SIGNUP_IP_WINDOW_SEC = 60 * 60; // 1 hour

const RESET_EMAIL_COOLDOWN_SEC = 60; // 60 seconds
const RESET_IP_MAX = 10;
const RESET_IP_WINDOW_SEC = 60 * 60; // 1 hour

// Atomic Lua script: increments counter and sets TTL only when newly created (or if no TTL)
const ATOMIC_INCR_LUA = `
local current = redis.call("INCR", KEYS[1])
if current == 1 then
  redis.call("EXPIRE", KEYS[1], tonumber(ARGV[1]))
end
local ttl = redis.call("TTL", KEYS[1])
if ttl < 0 then
  redis.call("EXPIRE", KEYS[1], tonumber(ARGV[1]))
  ttl = tonumber(ARGV[1])
end
return { current, ttl }
`;

interface MemoryEntry {
  count: number;
  expiresAt: number;
}

// Local-only fallback when Upstash Redis env vars are not configured
const memoryStore = new Map<string, MemoryEntry>();
let warnedNoRedis = false;

function isUpstashConfigured(): boolean {
  return Boolean(
    process.env.UPSTASH_REDIS_REST_URL?.trim() &&
      process.env.UPSTASH_REDIS_REST_TOKEN?.trim()
  );
}

function warnIfMissingRedisInProd() {
  if (!warnedNoRedis && process.env.NODE_ENV === "production") {
    warnedNoRedis = true;
    console.warn(
      "[Security] UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN not set; falling back to per-instance memory rate limiting."
    );
  }
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function hashIdentifier(value: string): string {
  const salt = process.env.RATE_LIMIT_SALT || "jobfittracker-rl-v1";
  return crypto
    .createHash("sha256")
    .update(`${salt}:${value}`)
    .digest("hex")
    .slice(0, 32);
}

export function extractClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "127.0.0.1";
}

async function upstashCommand(command: unknown[]): Promise<unknown> {
  const url = process.env.UPSTASH_REDIS_REST_URL!.trim().replace(/\/+$/, "");
  const token = process.env.UPSTASH_REDIS_REST_TOKEN!.trim();

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Upstash REST error: ${res.status}`);
  }
  const json = (await res.json()) as { result?: unknown; error?: string };
  if (json.error) {
    throw new Error(`Upstash command error: ${json.error}`);
  }
  return json.result;
}

async function atomicIncrement(
  key: string,
  windowSeconds: number
): Promise<{ count: number; ttlSeconds: number }> {
  if (isUpstashConfigured()) {
    const result = (await upstashCommand([
      "EVAL",
      ATOMIC_INCR_LUA,
      "1",
      key,
      String(windowSeconds),
    ])) as [number, number];
    return {
      count: Number(result[0]) || 1,
      ttlSeconds: Math.max(1, Number(result[1]) || windowSeconds),
    };
  }

  warnIfMissingRedisInProd();
  const now = Date.now();
  const existing = memoryStore.get(key);
  if (!existing || existing.expiresAt <= now) {
    memoryStore.set(key, {
      count: 1,
      expiresAt: now + windowSeconds * 1000,
    });
    return { count: 1, ttlSeconds: windowSeconds };
  }
  existing.count += 1;
  return {
    count: existing.count,
    ttlSeconds: Math.max(1, Math.ceil((existing.expiresAt - now) / 1000)),
  };
}

async function getCountAndTtl(
  key: string
): Promise<{ count: number; ttlSeconds: number }> {
  if (isUpstashConfigured()) {
    const [rawCount, rawTtl] = await Promise.all([
      upstashCommand(["GET", key]),
      upstashCommand(["TTL", key]),
    ]);
    const count = Number(rawCount) || 0;
    const ttlSeconds = Math.max(0, Number(rawTtl) || 0);
    return { count, ttlSeconds };
  }

  const now = Date.now();
  const existing = memoryStore.get(key);
  if (!existing || existing.expiresAt <= now) {
    memoryStore.delete(key);
    return { count: 0, ttlSeconds: 0 };
  }
  return {
    count: existing.count,
    ttlSeconds: Math.max(1, Math.ceil((existing.expiresAt - now) / 1000)),
  };
}

async function deleteKey(key: string): Promise<void> {
  if (isUpstashConfigured()) {
    await upstashCommand(["DEL", key]);
    return;
  }
  memoryStore.delete(key);
}

async function setCooldownLock(
  key: string,
  cooldownSeconds: number
): Promise<void> {
  if (isUpstashConfigured()) {
    await upstashCommand(["SET", key, "1", "EX", String(cooldownSeconds)]);
    return;
  }
  memoryStore.set(key, {
    count: 1,
    expiresAt: Date.now() + cooldownSeconds * 1000,
  });
}

function loginEmailKey(email: string) {
  return `rl:login:em:${hashIdentifier(normalizeEmail(email))}`;
}
function loginLockKey(email: string) {
  return `rl:login:lk:${hashIdentifier(normalizeEmail(email))}`;
}
function loginIpKey(ip: string) {
  return `rl:login:ip:${hashIdentifier(ip)}`;
}

/**
 * Checks whether password login is currently allowed for this email + IP
 * without incrementing failure counters.
 */
export async function checkLoginRateLimit(
  email: string,
  ip: string
): Promise<RateLimitResult> {
  const [lockState, emailState, ipState] = await Promise.all([
    getCountAndTtl(loginLockKey(email)),
    getCountAndTtl(loginEmailKey(email)),
    getCountAndTtl(loginIpKey(ip)),
  ]);

  if (lockState.count > 0 && lockState.ttlSeconds > 0) {
    return {
      allowed: false,
      retryAfterSeconds: lockState.ttlSeconds,
      remaining: 0,
    };
  }

  if (emailState.count >= LOGIN_EMAIL_MAX_FAILURES) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, emailState.ttlSeconds || LOGIN_EMAIL_BASE_WINDOW_SEC),
      remaining: 0,
    };
  }

  if (ipState.count >= LOGIN_IP_MAX_FAILURES) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, ipState.ttlSeconds || LOGIN_IP_WINDOW_SEC),
      remaining: 0,
    };
  }

  return {
    allowed: true,
    retryAfterSeconds: 0,
    remaining: Math.max(0, LOGIN_EMAIL_MAX_FAILURES - emailState.count),
  };
}

/**
 * Records a failed password login attempt and applies progressive cooldown
 * (15m -> 30m -> 60m cap, never permanent lockout).
 */
export async function recordLoginFailure(
  email: string,
  ip: string
): Promise<RateLimitResult> {
  const [emailInc, ipInc] = await Promise.all([
    atomicIncrement(loginEmailKey(email), LOGIN_EMAIL_BASE_WINDOW_SEC),
    atomicIncrement(loginIpKey(ip), LOGIN_IP_WINDOW_SEC),
  ]);

  if (emailInc.count >= LOGIN_EMAIL_MAX_FAILURES) {
    // Progressive cooldown: 15m at 5 failures, 30m at 6, 60m cap at 7+
    const extraSteps = Math.min(2, emailInc.count - LOGIN_EMAIL_MAX_FAILURES);
    const cooldownSec = LOGIN_EMAIL_BASE_WINDOW_SEC * Math.pow(2, extraSteps);
    await setCooldownLock(loginLockKey(email), cooldownSec);
    return {
      allowed: false,
      retryAfterSeconds: cooldownSec,
      remaining: 0,
    };
  }

  if (ipInc.count >= LOGIN_IP_MAX_FAILURES) {
    return {
      allowed: false,
      retryAfterSeconds: ipInc.ttlSeconds,
      remaining: 0,
    };
  }

  return {
    allowed: true,
    retryAfterSeconds: 0,
    remaining: Math.max(0, LOGIN_EMAIL_MAX_FAILURES - emailInc.count),
  };
}

/**
 * Resets email failure counters after successful authentication.
 */
export async function clearLoginFailures(email: string): Promise<void> {
  await Promise.all([
    deleteKey(loginEmailKey(email)),
    deleteKey(loginLockKey(email)),
  ]);
}

/**
 * Enforces signup limits: max 3/email/hour and max 10/IP/hour.
 */
export async function checkAndRecordSignupRateLimit(
  email: string,
  ip: string
): Promise<RateLimitResult> {
  const emKey = `rl:signup:em:${hashIdentifier(normalizeEmail(email))}`;
  const ipKey = `rl:signup:ip:${hashIdentifier(ip)}`;

  const [emState, ipState] = await Promise.all([
    atomicIncrement(emKey, SIGNUP_EMAIL_WINDOW_SEC),
    atomicIncrement(ipKey, SIGNUP_IP_WINDOW_SEC),
  ]);

  if (emState.count > SIGNUP_EMAIL_MAX) {
    return {
      allowed: false,
      retryAfterSeconds: emState.ttlSeconds,
      remaining: 0,
    };
  }
  if (ipState.count > SIGNUP_IP_MAX) {
    return {
      allowed: false,
      retryAfterSeconds: ipState.ttlSeconds,
      remaining: 0,
    };
  }

  return {
    allowed: true,
    retryAfterSeconds: 0,
    remaining: Math.max(0, SIGNUP_EMAIL_MAX - emState.count),
  };
}

/**
 * Enforces password reset limits: 60-second cooldown per email + 10/IP/hour.
 */
export async function checkAndRecordResetRateLimit(
  email: string,
  ip: string
): Promise<RateLimitResult> {
  const emKey = `rl:reset:em:${hashIdentifier(normalizeEmail(email))}`;
  const ipKey = `rl:reset:ip:${hashIdentifier(ip)}`;

  const [emState, ipState] = await Promise.all([
    atomicIncrement(emKey, RESET_EMAIL_COOLDOWN_SEC),
    atomicIncrement(ipKey, RESET_IP_WINDOW_SEC),
  ]);

  if (emState.count > 1) {
    return {
      allowed: false,
      retryAfterSeconds: emState.ttlSeconds,
      remaining: 0,
    };
  }

  if (ipState.count > RESET_IP_MAX) {
    return {
      allowed: false,
      retryAfterSeconds: ipState.ttlSeconds,
      remaining: 0,
    };
  }

  return {
    allowed: true,
    retryAfterSeconds: 0,
    remaining: Math.max(0, RESET_IP_MAX - ipState.count),
  };
}
