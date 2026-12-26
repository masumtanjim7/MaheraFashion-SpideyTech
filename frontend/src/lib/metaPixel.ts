import { env } from "./env";

export const SITE_CURRENCY = "BDT" as const;

export type MetaStandardEvent =
  | "PageView"
  | "ViewContent"
  | "AddToCart"
  | "InitiateCheckout"
  | "Purchase"
  | "Lead"
  | "Contact"
  | "Search";

export interface MetaCustomData {
  value?: number;
  currency?: string;
  content_ids?: string[];
  content_name?: string;
  content_category?: string;
  content_type?: "product" | "product_group";
  num_items?: number;
  order_id?: string;
  search_string?: string;
}

export interface MetaUserDataInput {
  email?: string;
  phone?: string;
}

type FbqFunction = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue?: unknown[][];
  push?: (...args: unknown[]) => void;
  loaded?: boolean;
  version?: string;
};

declare global {
  interface Window {
    fbq?: FbqFunction;
    _fbq?: FbqFunction;
  }
}

let initializedPixelId: string | null = null;

export function isMetaPixelEnabled(): boolean {
  return Boolean(env.metaPixelId);
}

/**
 * Safely creates Meta's lightweight fbq command queue stub and calls fbq('init', pixelId)
 * at most once per page load (guards against React Strict Mode duplicate init).
 */
export function ensureMetaPixelInit(): boolean {
  if (typeof window === "undefined" || !env.metaPixelId) return false;

  if (!window.fbq) {
    const fbq: FbqFunction = function (...args: unknown[]) {
      if (fbq.callMethod) {
        fbq.callMethod(...args);
      } else {
        fbq.queue?.push(args);
      }
    };
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = "2.0";
    fbq.queue = [];
    window.fbq = fbq;
    if (!window._fbq) window._fbq = fbq;
  }

  if (initializedPixelId !== env.metaPixelId) {
    initializedPixelId = env.metaPixelId;
    window.fbq("init", env.metaPixelId);
  }

  return true;
}

export function generateMetaEventId(prefix = "evt"): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Fires a standard Meta event via browser Pixel AND mirrors it to /api/meta-capi
 * using the exact same event_id so Meta deduplicates browser + server events.
 */
export function trackMetaEvent(
  eventName: MetaStandardEvent,
  customData?: MetaCustomData,
  userData?: MetaUserDataInput
): string | null {
  if (typeof window === "undefined" || !env.metaPixelId) return null;
  if (!ensureMetaPixelInit()) return null;

  const eventId = generateMetaEventId(eventName.toLowerCase());
  const cleanedCustomData = customData
    ? Object.fromEntries(Object.entries(customData).filter(([, v]) => v !== undefined && v !== ""))
    : undefined;

  // 1. Browser Pixel (never send raw PII in customData)
  try {
    if (cleanedCustomData && Object.keys(cleanedCustomData).length > 0) {
      window.fbq?.("track", eventName, cleanedCustomData, { eventID: eventId });
    } else {
      window.fbq?.("track", eventName, {}, { eventID: eventId });
    }
  } catch {
    // Keep UI unaffected if an ad blocker blocks fbq
  }

  // 2. Server-side CAPI mirror (gracefully skips server-side if META_CAPI_ACCESS_TOKEN is unset)
  try {
    void fetch("/api/meta-capi", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({
        event_name: eventName,
        event_id: eventId,
        event_source_url: window.location.href,
        custom_data: cleanedCustomData,
        user_data: userData,
      }),
    }).catch(() => {});
  } catch {
    // Non-blocking analytics
  }

  return eventId;
}

// ================= STANDARD EVENT HELPERS =================

export const trackPageView = () => trackMetaEvent("PageView");

export const trackViewContent = (params: {
  id: string;
  name: string;
  category?: string;
  value: number;
}) =>
  trackMetaEvent("ViewContent", {
    content_ids: [params.id],
    content_name: params.name,
    content_category: params.category,
    content_type: "product",
    value: params.value,
    currency: SITE_CURRENCY,
  });

export const trackAddToCart = (params: {
  id: string;
  name: string;
  value: number;
  quantity: number;
}) =>
  trackMetaEvent("AddToCart", {
    content_ids: [params.id],
    content_name: params.name,
    content_type: "product",
    value: params.value,
    num_items: params.quantity,
    currency: SITE_CURRENCY,
  });

export const trackInitiateCheckout = (params: {
  ids: string[];
  value: number;
  numItems: number;
}) =>
  trackMetaEvent("InitiateCheckout", {
    content_ids: params.ids,
    content_type: "product",
    value: params.value,
    num_items: params.numItems,
    currency: SITE_CURRENCY,
  });

export const trackPurchase = (params: {
  orderId: string;
  ids: string[];
  value: number;
  numItems: number;
  email?: string;
  phone?: string;
}) =>
  trackMetaEvent(
    "Purchase",
    {
      order_id: params.orderId,
      content_ids: params.ids,
      content_type: "product",
      value: params.value,
      num_items: params.numItems,
      currency: SITE_CURRENCY,
    },
    { email: params.email, phone: params.phone }
  );

export const trackContact = (params?: { subject?: string; email?: string; phone?: string }) =>
  trackMetaEvent(
    "Contact",
    params?.subject ? { content_name: params.subject } : undefined,
    { email: params?.email, phone: params?.phone }
  );

export const trackLead = (params?: { contentName?: string; value?: number; email?: string; phone?: string }) =>
  trackMetaEvent(
    "Lead",
    params?.contentName || params?.value !== undefined
      ? {
          content_name: params?.contentName,
          value: params?.value,
          currency: params?.value !== undefined ? SITE_CURRENCY : undefined,
        }
      : undefined,
    { email: params?.email, phone: params?.phone }
  );

export const trackSearch = (searchString: string) =>
  trackMetaEvent("Search", { search_string: searchString });
