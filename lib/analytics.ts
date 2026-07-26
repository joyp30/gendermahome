export type AnalyticsEvent =
  | "landing_view"
  | "hero_cta_click"
  | "secondary_cta_click"
  | "scroll_50"
  | "scroll_90"
  | "price_section_view"
  | "price_intent_select"
  | "lead_form_start"
  | "lead_form_step_complete"
  | "lead_form_submit"
  | "lead_form_error"
  | "interview_opt_in"
  | "thank_you_view"
  | "share_click";

export type Attribution = {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  referrer?: string;
};

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
  }
}

const attributionKey = "genderma_first_touch_v1";

function clean(value: string | null, max = 180) {
  return (value || "").trim().slice(0, max);
}

export function captureAttribution(): Attribution {
  if (typeof window === "undefined") return {};
  const stored = window.localStorage.getItem(attributionKey);
  if (stored) {
    try {
      return JSON.parse(stored) as Attribution;
    } catch {
      window.localStorage.removeItem(attributionKey);
    }
  }

  const params = new URLSearchParams(window.location.search);
  const attribution: Attribution = {
    utm_source: clean(params.get("utm_source")),
    utm_medium: clean(params.get("utm_medium")),
    utm_campaign: clean(params.get("utm_campaign")),
    utm_content: clean(params.get("utm_content")),
    referrer: clean(document.referrer, 500),
  };
  const compact = Object.fromEntries(Object.entries(attribution).filter(([, value]) => value)) as Attribution;
  window.localStorage.setItem(attributionKey, JSON.stringify(compact));
  return compact;
}

export function getAttribution(): Attribution {
  if (typeof window === "undefined") return {};
  return captureAttribution();
}

export function getOrCreateAnonymousId() {
  if (typeof window === "undefined") return "";
  const key = "genderma_anonymous_id_v1";
  let value = window.localStorage.getItem(key);
  if (!value) {
    value = crypto.randomUUID();
    window.localStorage.setItem(key, value);
  }
  return value;
}

export function getOrCreateSessionId() {
  if (typeof window === "undefined") return "";
  const key = "genderma_session_id_v1";
  let value = window.sessionStorage.getItem(key);
  if (!value) {
    value = crypto.randomUUID();
    window.sessionStorage.setItem(key, value);
  }
  return value;
}

export function track(event: AnalyticsEvent, properties: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  const payload = {
    event,
    ...properties,
    page_path: window.location.pathname,
    timestamp: new Date().toISOString(),
  };
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(payload);
  const observed = document.documentElement.dataset.analyticsEvents?.split(",").filter(Boolean) || [];
  document.documentElement.dataset.analyticsEvents = [...observed, event].join(",");
  window.dispatchEvent(new CustomEvent("genderma:analytics", { detail: payload }));
  const endpoint = process.env.NEXT_PUBLIC_ANALYTICS_ENDPOINT;
  if (endpoint) navigator.sendBeacon?.(endpoint, JSON.stringify(payload));
}
