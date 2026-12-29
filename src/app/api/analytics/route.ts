import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { verifyAdminSession } from "@/lib/auth";
import {
  getAnalyticsSummary,
  recordPageView,
  recordSectionDurations,
  type SectionDurationEvent,
} from "@/lib/analytics-store";

function detectDevice(userAgent: string): "Desktop" | "Mobile" | "Tablet" {
  const ua = userAgent.toLowerCase();
  if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/i.test(ua)) {
    return "Tablet";
  }
  if (/mobile|iphone|ipod|android|blackberry|opera mini|iemobile/i.test(ua)) {
    return "Mobile";
  }
  return "Desktop";
}

function cleanReferrer(raw: string): string {
  if (!raw) return "Direct";
  try {
    const parsed = new URL(raw);
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
    if (!host || host.includes("localhost") || host.includes("127.0.0.1")) {
      return "Direct";
    }
    return host.slice(0, 64);
  } catch {
    return "Direct";
  }
}

function isSafePath(p: string): boolean {
  return (
    p.startsWith("/") &&
    p.length <= 120 &&
    !p.startsWith("/cxo") &&
    p !== "/intern" &&
    !p.startsWith("/intern/") &&
    !p.startsWith("/portal") &&
    !p.startsWith("/manage") &&
    !p.startsWith("/api")
  );
}

export async function GET(req: Request) {
  const isAuthenticated = await verifyAdminSession();
  if (!isAuthenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const rawDays = Number(searchParams.get("days") || "14");
  const days = [7, 14, 30, 0].includes(rawDays) ? rawDays : 14;

  const summary = await getAnalyticsSummary(days);
  return NextResponse.json(summary);
}

export async function POST(req: Request) {
  try {
    const ua = req.headers.get("user-agent") || "";
    // Skip obvious crawler bots
    if (/bot|crawl|spider|slurp|lighthouse|headless/i.test(ua)) {
      return NextResponse.json({ ok: true, ignored: true });
    }

    const body = await req.json();
    const visitorId =
      typeof body.visitorId === "string" ? body.visitorId.trim().slice(0, 64) : "";
    const sessionId =
      typeof body.sessionId === "string" ? body.sessionId.trim().slice(0, 64) : "";
    const pagePath =
      typeof body.pagePath === "string" ? body.pagePath.trim().split("?")[0] : "";

    if (!visitorId || !sessionId || !isSafePath(pagePath)) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const nowIso = new Date().toISOString();
    const device = detectDevice(ua);
    const referrer = cleanReferrer(
      typeof body.referrer === "string" ? body.referrer : ""
    );

    const type = body.type === "engagement" ? "engagement" : "pageview";

    if (type === "pageview") {
      await recordPageView({
        id: randomUUID(),
        visitor_id: visitorId,
        session_id: sessionId,
        page_path: pagePath,
        referrer,
        device,
        duration_seconds: 0,
        created_at: nowIso,
      });
    }

    if (type === "engagement") {
      const pageDuration = Math.min(
        3600,
        Math.max(0, Number(body.pageDurationSec) || 0)
      );
      if (pageDuration > 0) {
        await recordPageView({
          id: randomUUID(),
          visitor_id: visitorId,
          session_id: sessionId,
          page_path: pagePath,
          referrer,
          device,
          duration_seconds: Math.round(pageDuration),
          created_at: nowIso,
        });
      }

      const rawSections = body.sections;
      if (rawSections && typeof rawSections === "object" && !Array.isArray(rawSections)) {
        const events: SectionDurationEvent[] = [];
        for (const [secId, rawVal] of Object.entries(rawSections)) {
          const cleanId = secId.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 48);
          const seconds = Math.min(1800, Math.max(0, Math.round(Number(rawVal) || 0)));
          if (cleanId && seconds >= 1) {
            events.push({
              id: randomUUID(),
              visitor_id: visitorId,
              session_id: sessionId,
              page_path: pagePath,
              section_id: cleanId,
              duration_seconds: seconds,
              created_at: nowIso,
            });
          }
        }
        await recordSectionDurations(events);
      }
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
