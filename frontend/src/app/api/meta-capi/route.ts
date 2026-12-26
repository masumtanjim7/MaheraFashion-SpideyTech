import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

const ALLOWED_EVENTS = new Set([
  "PageView",
  "ViewContent",
  "AddToCart",
  "InitiateCheckout",
  "Purchase",
  "Lead",
  "Contact",
  "Search",
]);

// Meta Graph API v26.0 (configurable via META_GRAPH_API_VERSION env var)
const DEFAULT_GRAPH_API_VERSION = "v26.0";

function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

function normalizeAndHashEmail(email?: unknown): string | null {
  if (typeof email !== "string") return null;
  const cleaned = email.trim().toLowerCase();
  return cleaned ? sha256(cleaned) : null;
}

function normalizeAndHashPhone(phone?: unknown): string | null {
  if (typeof phone !== "string") return null;
  let digits = phone.replace(/\D/g, "");
  if (!digits) return null;
  // Normalize local Bangladeshi numbers (01XXXXXXXXX -> 8801XXXXXXXXX) per Meta E.164 digits guidance
  if (digits.length === 11 && digits.startsWith("01")) {
    digits = `88${digits}`;
  }
  return sha256(digits);
}

function extractClientIp(request: NextRequest): string | undefined {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  return realIp || undefined;
}

interface MetaCapiBody {
  event_name?: string;
  event_id?: string;
  event_source_url?: string;
  custom_data?: Record<string, unknown>;
  user_data?: {
    email?: string;
    phone?: string;
  };
}

export async function POST(request: NextRequest) {
  const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim();
  const accessToken = process.env.META_CAPI_ACCESS_TOKEN?.trim();

  // Gracefully skip if server-side CAPI credentials are not configured yet
  if (!pixelId || !accessToken) {
    return NextResponse.json(
      { ok: true, skipped: true, reason: "Meta CAPI credentials not configured" },
      { status: 200 }
    );
  }

  let body: MetaCapiBody;
  try {
    body = (await request.json()) as MetaCapiBody;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON payload" }, { status: 400 });
  }

  const eventName = body.event_name?.trim();
  if (!eventName || !ALLOWED_EVENTS.has(eventName)) {
    return NextResponse.json({ ok: false, error: "Invalid or unsupported event_name" }, { status: 400 });
  }

  const eventId = body.event_id?.trim() || `${eventName.toLowerCase()}_${Date.now()}`;
  const clientIp = extractClientIp(request);
  const clientUserAgent = request.headers.get("user-agent") || undefined;
  const fbp = request.cookies.get("_fbp")?.value;
  const fbc = request.cookies.get("_fbc")?.value;

  const hashedEmail = normalizeAndHashEmail(body.user_data?.email);
  const hashedPhone = normalizeAndHashPhone(body.user_data?.phone);

  const userData: Record<string, unknown> = {
    ...(clientIp ? { client_ip_address: clientIp } : {}),
    ...(clientUserAgent ? { client_user_agent: clientUserAgent } : {}),
    ...(fbp ? { fbp } : {}),
    ...(fbc ? { fbc } : {}),
    ...(hashedEmail ? { em: [hashedEmail] } : {}),
    ...(hashedPhone ? { ph: [hashedPhone] } : {}),
  };

  const eventPayload: Record<string, unknown> = {
    event_name: eventName,
    event_time: Math.floor(Date.now() / 1000),
    event_id: eventId,
    action_source: "website",
    ...(body.event_source_url ? { event_source_url: body.event_source_url } : {}),
    user_data: userData,
    ...(body.custom_data && Object.keys(body.custom_data).length > 0
      ? { custom_data: body.custom_data }
      : {}),
  };

  const testEventCode = process.env.META_TEST_EVENT_CODE?.trim();
  const apiVersion = process.env.META_GRAPH_API_VERSION?.trim() || DEFAULT_GRAPH_API_VERSION;

  const metaPayload: Record<string, unknown> = {
    data: [eventPayload],
    ...(testEventCode ? { test_event_code: testEventCode } : {}),
  };

  try {
    const endpoint = `https://graph.facebook.com/${encodeURIComponent(apiVersion)}/${encodeURIComponent(
      pixelId
    )}/events?access_token=${encodeURIComponent(accessToken)}`;

    const metaRes = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(metaPayload),
    });

    const result = await metaRes.json().catch(() => ({}));
    if (!metaRes.ok) {
      return NextResponse.json(
        { ok: false, status: metaRes.status, error: result?.error?.message || "Meta Graph API error" },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      event_id: eventId,
      events_received: result?.events_received ?? 1,
    });
  } catch {
    return NextResponse.json({ ok: false, error: "Failed to reach Meta Graph API" }, { status: 502 });
  }
}
