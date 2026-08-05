/**
 * Minimal Google Analytics (gtag.js) helper.
 *
 * All tracking is a no-op unless GA_MEASUREMENT_ID is present in the
 * environment (see .env.example). The gtag snippet itself is injected into
 * the document head by src/routes/__root.tsx.
 */

const GA_MEASUREMENT_ID: string | undefined = import.meta.env
  .GA_MEASUREMENT_ID as string | undefined;

type GtagWindow = Window & {
  gtag?: (...args: unknown[]) => void;
};

// Dedupes pageview events for the same URL within one session. Covers the case
// where the router emits an onResolved event for the initial location right
// after our explicit first pageview fires.
let lastTrackedPath: string | null = null;

export function isAnalyticsEnabled(): boolean {
  return Boolean(GA_MEASUREMENT_ID);
}

export function getMeasurementId(): string | undefined {
  return GA_MEASUREMENT_ID;
}

/**
 * Fire a GA4 event. Safe to call anywhere (client-only, no-ops when
 * analytics is disabled or gtag hasn't loaded yet).
 */
export function trackEvent(name: string, params?: Record<string, unknown>): void {
  if (!isAnalyticsEnabled() || typeof window === "undefined") return;
  const w = window as GtagWindow;
  if (typeof w.gtag !== "function") return;
  w.gtag("event", name, params);
}

/**
 * Fire a page_view for the current URL. Used for SPA route changes —
 * the initial page view is also routed through here (the gtag config in
 * __root.tsx is created with send_page_view: false to avoid double counts).
 */
export function trackPageview(): void {
  if (!isAnalyticsEnabled() || typeof window === "undefined") return;
  const path = window.location.pathname + window.location.search;
  if (lastTrackedPath === path) return;
  lastTrackedPath = path;
  const w = window as GtagWindow;
  if (typeof w.gtag !== "function") return;
  w.gtag("event", "page_view", {
    page_path: path,
    page_title: document.title,
    page_location: window.location.href,
  });
}
