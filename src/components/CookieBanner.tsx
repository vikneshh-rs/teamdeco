"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Cookie } from "lucide-react";

const STORAGE_KEY = "deco_cookie_notice_ack";

export function CookieBanner() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!pathname) return;
    if (
      pathname.startsWith("/cxo") ||
      pathname === "/intern" ||
      pathname.startsWith("/intern/") ||
      pathname.startsWith("/portal") ||
      pathname.startsWith("/manage")
    ) {
      return;
    }
    try {
      const ack = window.localStorage.getItem(STORAGE_KEY);
      if (!ack) {
        setVisible(true);
      }
    } catch {
      // Ignore storage restrictions
    }
  }, [pathname]);

  const handleAccept = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Ignore storage restrictions
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <aside
      className="cb-wrap"
      role="region"
      aria-label="Cookie and privacy notice"
    >
      <div className="cb-card">
        <span className="cb-icon" aria-hidden="true">
          <Cookie size={16} />
        </span>
        <p className="cb-text">
          We use minimal first-party storage and anonymous analytics to improve
          your experience — no ad trackers. Read our{" "}
          <Link href="/cookies">Cookies</Link> &amp;{" "}
          <Link href="/privacy">Privacy Policy</Link>.
        </p>
        <button type="button" className="cb-btn" onClick={handleAccept}>
          Got it
        </button>
      </div>
    </aside>
  );
}
