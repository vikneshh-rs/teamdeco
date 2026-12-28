import { promises as fs } from "fs";
import path from "path";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export interface PageViewEvent {
  id: string;
  visitor_id: string;
  session_id: string;
  page_path: string;
  referrer: string;
  device: "Desktop" | "Mobile" | "Tablet";
  duration_seconds: number;
  created_at: string;
}

export interface SectionDurationEvent {
  id: string;
  visitor_id: string;
  session_id: string;
  page_path: string;
  section_id: string;
  duration_seconds: number;
  created_at: string;
}

export interface AnalyticsSummary {
  timeframeDays: number;
  totalPageViews: number;
  uniqueVisitors: number;
  totalSessions: number;
  avgTimePerSessionSec: number;
  topSection: { sectionId: string; label: string; totalSec: number; avgSec: number; views: number } | null;
  dailyTrend: { date: string; label: string; views: number; visitors: number }[];
  sectionBreakdown: { sectionId: string; label: string; totalSec: number; avgSec: number; views: number; sharePct: number }[];
  pageBreakdown: { path: string; views: number; visitors: number }[];
  deviceBreakdown: { device: string; count: number; pct: number }[];
  sourceBreakdown: { source: string; count: number; pct: number }[];
  recentVisits: {
    id: string;
    visitorShort: string;
    pagePath: string;
    device: string;
    source: string;
    durationSec: number;
    createdAt: string;
  }[];
  storageMode: "supabase" | "local";
  storageDetail?: string;
}

interface LocalAnalyticsDb {
  pageViews: PageViewEvent[];
  sectionDurations: SectionDurationEvent[];
}

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "analytics.json");

const SECTION_LABELS: Record<string, string> = {
  hero: "Hero",
  about: "About DeCo",
  services: "Our Services (3D Solar System)",
  work: "Our Work (Bento Grid)",
  products: "Meet Cloutation",
  standards: "How We Build Things Right",
  originals: "DeCo Originals",
  partnership: "AIC-PECF Incubation & Interns",
  "orig-about": "Originals · About",
  domains: "Originals · Learning Domains",
  programmes: "Originals · Programmes",
  "orig-process": "Originals · Process",
  experiences: "Originals · Experiences",
  beyond: "Originals · Beyond Learning",
  who: "Originals · Who Can Join",
  institutions: "Originals · Institutions",
  faq: "Originals · FAQ",
  apply: "Internships · Application Form",
};

function getSectionLabel(id: string): string {
  return (
    SECTION_LABELS[id] ||
    id
      .replace(/[-_]+/g, " ")
      .replace(/\b\w/g, (m) => m.toUpperCase())
  );
}

function isSupabaseConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

function isSupabaseReadConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      (process.env.SUPABASE_SERVICE_ROLE_KEY ||
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  );
}

async function readLocalDb(): Promise<LocalAnalyticsDb> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return {
      pageViews: Array.isArray(parsed.pageViews) ? parsed.pageViews : [],
      sectionDurations: Array.isArray(parsed.sectionDurations)
        ? parsed.sectionDurations
        : [],
    };
  } catch {
    return { pageViews: [], sectionDurations: [] };
  }
}

async function writeLocalDb(db: LocalAnalyticsDb) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  // Keep latest 5000 page views / 15000 section rows locally to avoid unbounded growth
  const trimmed: LocalAnalyticsDb = {
    pageViews: db.pageViews.slice(-5000),
    sectionDurations: db.sectionDurations.slice(-15000),
  };
  await fs.writeFile(DATA_FILE, JSON.stringify(trimmed), "utf8");
}

export async function recordPageView(event: PageViewEvent): Promise<void> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      if (supabase) {
        const { error } = await supabase.from("analytics_page_views").insert({
          id: event.id,
          visitor_id: event.visitor_id,
          session_id: event.session_id,
          page_path: event.page_path,
          referrer: event.referrer,
          device: event.device,
          duration_seconds: event.duration_seconds,
          created_at: event.created_at,
        });
        if (!error) return;
      }
    } catch {
      // Fallback locally
    }
  }

  const db = await readLocalDb();
  const idx = db.pageViews.findIndex(
    (pv) => pv.session_id === event.session_id && pv.page_path === event.page_path
  );
  if (idx >= 0) {
    db.pageViews[idx].duration_seconds = Math.max(
      db.pageViews[idx].duration_seconds,
      event.duration_seconds
    );
  } else {
    db.pageViews.push(event);
  }
  await writeLocalDb(db);
}

export async function recordSectionDurations(
  events: SectionDurationEvent[]
): Promise<void> {
  if (events.length === 0) return;

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      if (supabase) {
        const { error } = await supabase
          .from("analytics_section_durations")
          .insert(events);
        if (!error) return;
      }
    } catch {
      // Fallback locally
    }
  }

  const db = await readLocalDb();
  for (const ev of events) {
    const idx = db.sectionDurations.findIndex(
      (s) =>
        s.session_id === ev.session_id &&
        s.page_path === ev.page_path &&
        s.section_id === ev.section_id
    );
    if (idx >= 0) {
      db.sectionDurations[idx].duration_seconds += ev.duration_seconds;
    } else {
      db.sectionDurations.push(ev);
    }
  }
  await writeLocalDb(db);
}

export async function getAnalyticsSummary(days = 14): Promise<AnalyticsSummary> {
  let pageViews: PageViewEvent[] = [];
  let sectionDurations: SectionDurationEvent[] = [];
  let storageMode: "supabase" | "local" = "local";
  let storageDetail: string | undefined;

  const cutoffMs = days > 0 ? Date.now() - days * 24 * 60 * 60 * 1000 : 0;
  const cutoffIso = cutoffMs > 0 ? new Date(cutoffMs).toISOString() : null;

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    storageDetail = "Missing NEXT_PUBLIC_SUPABASE_URL in Vercel env";
  } else if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    storageDetail = "Missing SUPABASE_SERVICE_ROLE_KEY in Vercel env";
  }

  if (isSupabaseReadConfigured()) {
    try {
      const supabase = createAdminClient() || (await createClient());
      if (supabase) {
        let pvQuery = supabase
          .from("analytics_page_views")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(2000);
        let secQuery = supabase
          .from("analytics_section_durations")
          .select("*")
          .limit(5000);

        if (cutoffIso) {
          pvQuery = pvQuery.gte("created_at", cutoffIso);
          secQuery = secQuery.gte("created_at", cutoffIso);
        }

        const [pvRes, secRes] = await Promise.all([pvQuery, secQuery]);
        if (!pvRes.error && !secRes.error && pvRes.data && secRes.data) {
          pageViews = pvRes.data as PageViewEvent[];
          sectionDurations = secRes.data as SectionDurationEvent[];
          storageMode = "supabase";
          storageDetail = undefined;
        } else {
          const errMsg = pvRes.error?.message || secRes.error?.message || "Unknown query error";
          console.warn("Supabase analytics read error:", errMsg);
          storageDetail = errMsg;
        }
      }
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : "Supabase connection failed";
      console.warn("Supabase analytics fallback to local:", errMsg);
      storageDetail = errMsg;
    }
  }

  if (storageMode === "local") {
    const db = await readLocalDb();
    pageViews = db.pageViews.filter((pv) =>
      cutoffMs > 0 ? new Date(pv.created_at).getTime() >= cutoffMs : true
    );
    sectionDurations = db.sectionDurations.filter((sd) =>
      cutoffMs > 0 ? new Date(sd.created_at).getTime() >= cutoffMs : true
    );
  }

  const uniqueVisitorSet = new Set(pageViews.map((p) => p.visitor_id));
  const sessionDurations = new Map<string, number>();
  for (const pv of pageViews) {
    sessionDurations.set(
      pv.session_id,
      (sessionDurations.get(pv.session_id) || 0) + (pv.duration_seconds || 0)
    );
  }
  const totalSessions = sessionDurations.size;
  const totalSessionSec = Array.from(sessionDurations.values()).reduce(
    (sum, v) => sum + v,
    0
  );
  const avgTimePerSessionSec =
    totalSessions > 0 ? Math.round(totalSessionSec / totalSessions) : 0;

  // Section breakdown
  const secMap = new Map<string, { totalSec: number; sessions: Set<string> }>();
  for (const ev of sectionDurations) {
    const key = ev.section_id;
    const entry = secMap.get(key) || { totalSec: 0, sessions: new Set<string>() };
    entry.totalSec += ev.duration_seconds || 0;
    entry.sessions.add(ev.session_id);
    secMap.set(key, entry);
  }
  const maxSectionTotal = Math.max(
    1,
    ...Array.from(secMap.values()).map((e) => e.totalSec)
  );
  const sectionBreakdown = Array.from(secMap.entries())
    .map(([sectionId, e]) => ({
      sectionId,
      label: getSectionLabel(sectionId),
      totalSec: Math.round(e.totalSec),
      avgSec: e.sessions.size > 0 ? Math.round(e.totalSec / e.sessions.size) : 0,
      views: e.sessions.size,
      sharePct: Math.round((e.totalSec / maxSectionTotal) * 100),
    }))
    .sort((a, b) => b.totalSec - a.totalSec);

  // Page breakdown
  const pageMap = new Map<string, { views: number; visitors: Set<string> }>();
  for (const pv of pageViews) {
    const entry = pageMap.get(pv.page_path) || {
      views: 0,
      visitors: new Set<string>(),
    };
    entry.views += 1;
    entry.visitors.add(pv.visitor_id);
    pageMap.set(pv.page_path, entry);
  }
  const pageBreakdown = Array.from(pageMap.entries())
    .map(([p, e]) => ({ path: p, views: e.views, visitors: e.visitors.size }))
    .sort((a, b) => b.views - a.views);

  // Device breakdown
  const devMap = new Map<string, number>();
  for (const pv of pageViews) {
    devMap.set(pv.device, (devMap.get(pv.device) || 0) + 1);
  }
  const totalPv = Math.max(1, pageViews.length);
  const deviceBreakdown = Array.from(devMap.entries())
    .map(([device, count]) => ({
      device,
      count,
      pct: Math.round((count / totalPv) * 100),
    }))
    .sort((a, b) => b.count - a.count);

  // Traffic sources
  const srcMap = new Map<string, number>();
  for (const pv of pageViews) {
    const src = pv.referrer || "Direct";
    srcMap.set(src, (srcMap.get(src) || 0) + 1);
  }
  const sourceBreakdown = Array.from(srcMap.entries())
    .map(([source, count]) => ({
      source,
      count,
      pct: Math.round((count / totalPv) * 100),
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  // Daily trend (last N days, capped at 30)
  const trendDays = days > 0 ? Math.min(days, 30) : 14;
  const dayBuckets = new Map<string, { views: number; visitors: Set<string> }>();
  for (let i = trendDays - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    const key = d.toISOString().slice(0, 10);
    dayBuckets.set(key, { views: 0, visitors: new Set<string>() });
  }
  for (const pv of pageViews) {
    const key = pv.created_at.slice(0, 10);
    const bucket = dayBuckets.get(key);
    if (bucket) {
      bucket.views += 1;
      bucket.visitors.add(pv.visitor_id);
    }
  }
  const dailyTrend = Array.from(dayBuckets.entries()).map(([date, b]) => ({
    date,
    label: new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    }),
    views: b.views,
    visitors: b.visitors.size,
  }));

  // Recent visits
  const recentVisits = [...pageViews]
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )
    .slice(0, 20)
    .map((pv) => ({
      id: pv.id,
      visitorShort: `#${pv.visitor_id.replace(/[^a-z0-9]/gi, "").slice(0, 6).toUpperCase()}`,
      pagePath: pv.page_path,
      device: pv.device,
      source: pv.referrer || "Direct",
      durationSec: Math.round(pv.duration_seconds || 0),
      createdAt: pv.created_at,
    }));

  return {
    timeframeDays: days,
    totalPageViews: pageViews.length,
    uniqueVisitors: uniqueVisitorSet.size,
    totalSessions,
    avgTimePerSessionSec,
    topSection: sectionBreakdown[0] || null,
    dailyTrend,
    sectionBreakdown,
    pageBreakdown,
    deviceBreakdown,
    sourceBreakdown,
    recentVisits,
    storageMode,
    storageDetail,
  };
}
