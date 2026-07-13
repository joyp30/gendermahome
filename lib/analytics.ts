export type AnalyticsEvent =
  | "page_view"
  | "launch_cta_click"
  | "lead_submit"
  | "survey_start"
  | "survey_complete"
  | "interview_opt_in"
  | "development_post_view";

declare global {
  interface Window { dataLayer?: Array<Record<string, unknown>>; }
}

export function track(event: AnalyticsEvent, properties: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  const payload = { event, ...properties, page_path: window.location.pathname, timestamp: new Date().toISOString() };
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(payload);
  const observed = document.documentElement.dataset.analyticsEvents?.split(",").filter(Boolean) || [];
  document.documentElement.dataset.analyticsEvents = [...observed, event].join(",");
  window.dispatchEvent(new CustomEvent("genderma:analytics", { detail: payload }));
  const endpoint = process.env.NEXT_PUBLIC_ANALYTICS_ENDPOINT;
  if (endpoint) navigator.sendBeacon?.(endpoint, JSON.stringify(payload));
}

export function getAttribution() {
  if (typeof window === "undefined") return {};
  const params = new URLSearchParams(window.location.search);
  return Object.fromEntries(["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "message"].map((key) => [key, params.get(key) || ""]).filter(([, value]) => value));
}
