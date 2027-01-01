import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { buildContactHref } from "@/lib/partner-match";
import {
  checkRateLimit,
  getClientIp,
  isAllowedOrigin,
} from "@/lib/security";
import { getWishById } from "@/lib/wishes";

const revealSchema = z.object({
  wishId: z.string().trim().min(4).max(64),
});

const RATE_LIMIT_MAX = 15;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;

export async function POST(request: NextRequest) {
  if (!isAllowedOrigin(request)) {
    return NextResponse.json(
      { error: "Cross-origin contact requests are not allowed." },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  const ip = getClientIp(request);
  const limit = checkRateLimit(
    `wish-contact:${ip}`,
    RATE_LIMIT_MAX,
    RATE_LIMIT_WINDOW_MS
  );
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error:
          "Too many contact reveals in a short time. Please try again in a few minutes.",
      },
      {
        status: 429,
        headers: {
          "Cache-Control": "no-store",
          "Retry-After": String(limit.retryAfterSec),
        },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Please send valid JSON in your request." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const parsed = revealSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid wish identifier." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const wish = await getWishById(parsed.data.wishId);
    if (!wish || !wish.openToPartner || !wish.contactPlatform || !wish.contactHandle) {
      return NextResponse.json(
        { error: "Contact details are not available for this wish." },
        { status: 404, headers: { "Cache-Control": "no-store" } }
      );
    }

    const href = buildContactHref(wish.contactPlatform, wish.contactHandle);
    return NextResponse.json(
      {
        contactPlatform: wish.contactPlatform,
        contactHandle: wish.contactHandle,
        href,
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to load contact details right now." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
