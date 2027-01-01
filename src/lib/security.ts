import type { NextRequest } from "next/server";

const rateBuckets = new Map<string, number[]>();

function pruneExpired(now: number, maxWindowMs: number) {
  if (rateBuckets.size < 250) return;
  for (const [key, timestamps] of rateBuckets.entries()) {
    const fresh = timestamps.filter((t) => now - t < maxWindowMs);
    if (fresh.length === 0) {
      rateBuckets.delete(key);
    } else {
      rateBuckets.set(key, fresh);
    }
  }
}

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  pruneExpired(now, windowMs);

  const existing = rateBuckets.get(key) ?? [];
  const active = existing.filter((t) => now - t < windowMs);

  if (active.length >= maxRequests) {
    const oldest = active[0] ?? now;
    const retryAfterSec = Math.max(
      1,
      Math.ceil((windowMs - (now - oldest)) / 1000)
    );
    rateBuckets.set(key, active);
    return { allowed: false, retryAfterSec };
  }

  active.push(now);
  rateBuckets.set(key, active);
  return { allowed: true, retryAfterSec: 0 };
}

export function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown";
}

export function isAllowedOrigin(request: NextRequest): boolean {
  if (process.env.NODE_ENV !== "production") return true;

  const origin = request.headers.get("origin");
  if (!origin) return true;

  let originHost = "";
  try {
    originHost = new URL(origin).hostname.toLowerCase();
  } catch {
    return false;
  }

  const requestHost = (
    request.headers.get("x-forwarded-host") ??
    request.headers.get("host") ??
    ""
  )
    .split(":")[0]
    .toLowerCase();

  if (requestHost && originHost === requestHost) return true;
  if (originHost === "2027.gozirim.tech") return true;
  if (originHost.endsWith(".vercel.app")) return true;
  return false;
}

export function stripControlChars(value: string): string {
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "");
}
