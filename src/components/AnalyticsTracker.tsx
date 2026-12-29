"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const VID_KEY = "deco_vid";
const SID_KEY = "deco_sid";

function getOrCreateId(storage: Storage, key: string): string {
  try {
    let val = storage.getItem(key);
    if (!val) {
      val =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      storage.setItem(key, val);
    }
    return val;
  } catch {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

function sendEvent(payload: Record<string, unknown>, useBeacon = false) {
  const json = JSON.stringify(payload);
  if (useBeacon && typeof navigator !== "undefined" && navigator.sendBeacon) {
    try {
      const blob = new Blob([json], { type: "application/json" });
      navigator.sendBeacon("/api/analytics", blob);
      return;
    } catch {
      // Fallback to fetch
    }
  }

  fetch("/api/analytics", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: json,
    keepalive: useBeacon,
  }).catch(() => {});
}

export function AnalyticsTracker() {
  const pathname = usePathname();
  const visibleSinceRef = useRef<Map<string, number>>(new Map());
  const accumulatedRef = useRef<Map<string, number>>(new Map());
  const pageStartRef = useRef<number>(0);

  useEffect(() => {
    if (!pathname) return;
    // Do not track admin portal or internal endpoints
    if (
      pathname.startsWith("/cxo") ||
      pathname === "/intern" ||
      pathname.startsWith("/intern/") ||
      pathname.startsWith("/portal") ||
      pathname.startsWith("/manage")
    ) {
      return;
    }

    const visitorId = getOrCreateId(window.localStorage, VID_KEY);
    const sessionId = getOrCreateId(window.sessionStorage, SID_KEY);
    const referrer = document.referrer || "";

    visibleSinceRef.current = new Map();
    accumulatedRef.current = new Map();
    pageStartRef.current = Date.now();

    // Send initial pageview
    sendEvent({
      type: "pageview",
      visitorId,
      sessionId,
      pagePath: pathname,
      referrer,
    });

    const stopAllVisibleTimers = (now: number) => {
      visibleSinceRef.current.forEach((startedAt, secId) => {
        const deltaSec = (now - startedAt) / 1000;
        if (deltaSec > 0.4) {
          accumulatedRef.current.set(
            secId,
            (accumulatedRef.current.get(secId) || 0) + deltaSec
          );
        }
      });
      visibleSinceRef.current.clear();
    };

    const flush = (useBeacon: boolean) => {
      const now = Date.now();
      const currentlyVisible = Array.from(visibleSinceRef.current.keys());
      stopAllVisibleTimers(now);

      // Restart timers for sections still in view if tab remains visible
      if (!document.hidden && !useBeacon) {
        currentlyVisible.forEach((secId) => {
          visibleSinceRef.current.set(secId, now);
        });
      }

      const sectionsPayload: Record<string, number> = {};
      let hasSectionData = false;
      accumulatedRef.current.forEach((sec, id) => {
        const rounded = Math.round(sec);
        if (rounded >= 1) {
          sectionsPayload[id] = rounded;
          hasSectionData = true;
        }
      });

      const pageDurationSec = Math.round((now - pageStartRef.current) / 1000);
      if (hasSectionData || pageDurationSec >= 2) {
        sendEvent(
          {
            type: "engagement",
            visitorId,
            sessionId,
            pagePath: pathname,
            referrer,
            pageDurationSec,
            sections: sectionsPayload,
          },
          useBeacon
        );
        accumulatedRef.current.clear();
      }
    };

    // Observe all sections with an id attribute (plus hero section tagged via data-section)
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("section[id], section.lg-hero")
    );
    const observer = new IntersectionObserver(
      (entries) => {
        if (document.hidden) return;
        const now = Date.now();
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          const secId = el.id || (el.classList.contains("lg-hero") ? "hero" : "");
          if (!secId) continue;

          if (entry.isIntersecting && entry.intersectionRatio >= 0.3) {
            if (!visibleSinceRef.current.has(secId)) {
              visibleSinceRef.current.set(secId, now);
            }
          } else {
            const startedAt = visibleSinceRef.current.get(secId);
            if (startedAt) {
              const deltaSec = (now - startedAt) / 1000;
              if (deltaSec > 0.4) {
                accumulatedRef.current.set(
                  secId,
                  (accumulatedRef.current.get(secId) || 0) + deltaSec
                );
              }
              visibleSinceRef.current.delete(secId);
            }
          }
        }
      },
      { threshold: [0, 0.3, 0.65] }
    );

    sections.forEach((sec) => observer.observe(sec));

    const heartbeat = window.setInterval(() => {
      if (!document.hidden) flush(false);
    }, 20000);

    const onVisibility = () => {
      if (document.hidden) {
        flush(true);
      } else {
        // Page came back into focus
        pageStartRef.current = Date.now();
      }
    };

    const onPageHide = () => flush(true);

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onPageHide);

    return () => {
      window.clearInterval(heartbeat);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onPageHide);
      observer.disconnect();
      flush(true);
    };
  }, [pathname]);

  return null;
}
