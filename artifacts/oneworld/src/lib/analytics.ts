/**
 * GA4 event helpers. gtag is loaded in index.html (G-YZEQ97R7V4).
 * Every event automatically carries the current page path so lead sources
 * can be attributed per page in GA4.
 */

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackEvent(name: string, params: Record<string, unknown> = {}): void {
  try {
    window.gtag?.("event", name, {
      page_path: window.location.pathname,
      ...params,
    });
  } catch {
    // analytics must never break the app
  }
}

/**
 * Global click tracking for tel: and WhatsApp links (header, footer, city
 * pages, blog CTAs, floating widget — everywhere, without per-link wiring).
 * Returns a cleanup function.
 */
export function initLinkClickTracking(): () => void {
  const handler = (e: MouseEvent) => {
    const anchor = (e.target as HTMLElement | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
    if (!anchor) return;
    const href = anchor.getAttribute("href") ?? "";
    if (href.startsWith("tel:")) {
      trackEvent("phone_call", { link_url: href, link_text: anchor.textContent?.trim().slice(0, 80) });
    } else if (href.includes("wa.me/") || href.includes("api.whatsapp.com")) {
      trackEvent("whatsapp_click", { link_url: href });
    }
  };
  document.addEventListener("click", handler, true);
  return () => document.removeEventListener("click", handler, true);
}
