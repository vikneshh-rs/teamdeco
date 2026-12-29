"use client";

import React, { useState } from "react";
import {
  Activity,
  BarChart3,
  Briefcase,
  Clock,
  GraduationCap,
  Inbox,
  LogOut,
  Monitor,
  RefreshCw,
  Smartphone,
  Tablet,
  Users,
} from "lucide-react";
import type { AnalyticsSummary } from "@/lib/analytics-store";
import type { InternshipApplication } from "@/lib/internship-store";
import type { InquiryRecord } from "@/lib/inquiries-store";
import type {
  InternAnnouncement,
  InternAttendanceRecord,
  InternProfile,
  InternTask,
} from "@/lib/intern-store";
import { DashboardInternships } from "@/components/DashboardInternships";
import { MentorInternPanel } from "@/components/MentorInternPanel";
import { logoutCxoAction } from "@/app/cxo/actions";

function formatDuration(sec: number): string {
  if (!sec || sec <= 0) return "0s";
  if (sec < 60) return `${Math.round(sec)}s`;
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return s > 0 ? `${m}m ${s}s` : `${m}m`;
}

function DeviceIcon({ device }: { device: string }) {
  if (device === "Mobile") return <Smartphone size={14} />;
  if (device === "Tablet") return <Tablet size={14} />;
  return <Monitor size={14} />;
}

export function PortalDashboardClient({
  initialAnalytics,
  internships,
  inquiries,
  internProfiles = [],
  internAttendance = [],
  internTasks = [],
  internAnnouncements = [],
}: {
  initialAnalytics: AnalyticsSummary;
  internships: InternshipApplication[];
  inquiries: InquiryRecord[];
  internProfiles?: InternProfile[];
  internAttendance?: InternAttendanceRecord[];
  internTasks?: InternTask[];
  internAnnouncements?: InternAnnouncement[];
}) {
  const [tab, setTab] = useState<
    "analytics" | "internships" | "intern-portal" | "inquiries"
  >("analytics");
  const [analytics, setAnalytics] = useState<AnalyticsSummary>(initialAnalytics);
  const [days, setDays] = useState<number>(initialAnalytics.timeframeDays);
  const [loading, setLoading] = useState(false);

  const fetchTimeframe = async (nextDays: number) => {
    setDays(nextDays);
    setLoading(true);
    try {
      const res = await fetch(`/api/analytics?days=${nextDays}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as AnalyticsSummary;
        setAnalytics(data);
      }
    } finally {
      setLoading(false);
    }
  };

  const maxDailyViews = Math.max(
    1,
    ...analytics.dailyTrend.map((d) => d.views)
  );

  return (
    <div className="mp-dash-shell">
      {/* Top Bar */}
      <header className="mp-dash-top">
        <div className="mp-dash-brand">
          <span className="mp-dash-badge">
            <Activity size={13} /> LIVE PORTAL
          </span>
          <h1>Management Console</h1>
          <span
            className="mp-storage-pill"
            title={analytics.storageDetail || undefined}
          >
            {analytics.storageMode === "supabase"
              ? "Supabase Postgres"
              : analytics.storageDetail
              ? `Local Preview · ${analytics.storageDetail}`
              : "Local Preview Store"}
          </span>
        </div>

        <div className="mp-dash-actions">
          <button
            type="button"
            className="mp-ghost-btn"
            onClick={() => void fetchTimeframe(days)}
            disabled={loading}
          >
            <RefreshCw size={14} className={loading ? "lg-spin" : ""} />
            <span>Refresh</span>
          </button>

          <form action={logoutCxoAction}>
            <button type="submit" className="mp-ghost-btn">
              <LogOut size={14} />
              <span>Sign out</span>
            </button>
          </form>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="mp-tabs" aria-label="Dashboard sections">
        <button
          type="button"
          className={tab === "analytics" ? "is-active" : ""}
          onClick={() => setTab("analytics")}
        >
          <BarChart3 size={15} />
          <span>Web Analytics</span>
        </button>
        <button
          type="button"
          className={tab === "internships" ? "is-active" : ""}
          onClick={() => setTab("internships")}
        >
          <GraduationCap size={15} />
          <span>Interns Applied ({internships.length})</span>
        </button>
        <button
          type="button"
          className={tab === "intern-portal" ? "is-active" : ""}
          onClick={() => setTab("intern-portal")}
        >
          <Briefcase size={15} />
          <span>Intern Portal ({internProfiles.length})</span>
        </button>
        <button
          type="button"
          className={tab === "inquiries" ? "is-active" : ""}
          onClick={() => setTab("inquiries")}
        >
          <Inbox size={15} />
          <span>Inquiries ({inquiries.length})</span>
        </button>
      </nav>

      {/* ANALYTICS TAB */}
      {tab === "analytics" && (
        <div className="mp-content">
          {/* Timeframe Switcher */}
          <div className="mp-filter-row">
            <span className="mp-section-eyebrow">OVERVIEW</span>
            <div className="mp-range-pills">
              {[
                { val: 7, label: "7 Days" },
                { val: 14, label: "14 Days" },
                { val: 30, label: "30 Days" },
                { val: 0, label: "All Time" },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  className={days === opt.val ? "is-active" : ""}
                  onClick={() => void fetchTimeframe(opt.val)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* KPI Cards */}
          <div className="mp-kpi-grid">
            <article className="mp-kpi-card">
              <div className="mp-kpi-head">
                <span>Unique Visitors</span>
                <Users size={15} />
              </div>
              <div className="mp-kpi-val">{analytics.uniqueVisitors}</div>
              <small>{analytics.totalSessions} total sessions</small>
            </article>

            <article className="mp-kpi-card">
              <div className="mp-kpi-head">
                <span>Total Page Views</span>
                <BarChart3 size={15} />
              </div>
              <div className="mp-kpi-val">{analytics.totalPageViews}</div>
              <small>Across public routes</small>
            </article>

            <article className="mp-kpi-card">
              <div className="mp-kpi-head">
                <span>Avg. Session Time</span>
                <Clock size={15} />
              </div>
              <div className="mp-kpi-val">
                {formatDuration(analytics.avgTimePerSessionSec)}
              </div>
              <small>Active dwell time</small>
            </article>

            <article className="mp-kpi-card is-accent">
              <div className="mp-kpi-head">
                <span>Top Section</span>
                <Activity size={15} />
              </div>
              <div className="mp-kpi-val-sm">
                {analytics.topSection?.label || "Collecting data..."}
              </div>
              <small>
                {analytics.topSection
                  ? `${formatDuration(analytics.topSection.avgSec)} avg · ${
                      analytics.topSection.views
                    } viewers`
                  : "Browse the site to populate"}
              </small>
            </article>
          </div>

          {/* Daily Trend Chart */}
          <section className="mp-panel">
            <div className="mp-panel-head">
              <div>
                <span className="mp-section-eyebrow">TRAFFIC TREND</span>
                <h2>Daily Visitors &amp; Views</h2>
              </div>
            </div>

            <div className="mp-chart-wrap">
              {analytics.dailyTrend.map((d) => {
                const hPct = Math.max(4, Math.round((d.views / maxDailyViews) * 100));
                return (
                  <div
                    key={d.date}
                    className="mp-bar-col"
                    title={`${d.label}: ${d.views} views, ${d.visitors} visitors`}
                  >
                    <div className="mp-bar-track">
                      <div
                        className="mp-bar-fill"
                        style={{ height: d.views > 0 ? `${hPct}%` : "4px" }}
                      />
                    </div>
                    <span className="mp-bar-val">{d.views > 0 ? d.views : ""}</span>
                    <span className="mp-bar-lbl">{d.label}</span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Section Time-Spent Ranking + Breakdown */}
          <div className="mp-split-grid">
            <section className="mp-panel">
              <div className="mp-panel-head">
                <div>
                  <span className="mp-section-eyebrow">ATTENTION HEATMAP</span>
                  <h2>Time Spent by Section</h2>
                </div>
              </div>

              {analytics.sectionBreakdown.length === 0 ? (
                <p className="mp-empty">
                  No section timing events yet. Once visitors scroll through
                  your landing page, Originals, or Internships, active dwell
                  time per section appears here automatically.
                </p>
              ) : (
                <div className="mp-rank-list">
                  {analytics.sectionBreakdown.map((sec, idx) => (
                    <div key={sec.sectionId} className="mp-rank-row">
                      <div className="mp-rank-top">
                        <span className="mp-rank-name">
                          <span className="mp-rank-num">0{idx + 1}</span>
                          {sec.label}
                        </span>
                        <span className="mp-rank-metrics">
                          <strong>{formatDuration(sec.totalSec)}</strong> total ·{" "}
                          {formatDuration(sec.avgSec)} avg · {sec.views} views
                        </span>
                      </div>
                      <div className="mp-rank-track">
                        <div
                          className="mp-rank-fill"
                          style={{ width: `${Math.max(5, sec.sharePct)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <div className="mp-side-col">
              <section className="mp-panel">
                <span className="mp-section-eyebrow">TOP PAGES</span>
                <h2 style={{ marginBottom: 14 }}>Pages Visited</h2>
                {analytics.pageBreakdown.length === 0 ? (
                  <p className="mp-empty">No page views yet.</p>
                ) : (
                  <ul className="mp-mini-list">
                    {analytics.pageBreakdown.map((p) => (
                      <li key={p.path}>
                        <code>{p.path}</code>
                        <span>
                          {p.views} views · {p.visitors} uniq
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="mp-panel">
                <span className="mp-section-eyebrow">DEVICES</span>
                <h2 style={{ marginBottom: 14 }}>Visitor Devices</h2>
                {analytics.deviceBreakdown.length === 0 ? (
                  <p className="mp-empty">No device data yet.</p>
                ) : (
                  <ul className="mp-mini-list">
                    {analytics.deviceBreakdown.map((d) => (
                      <li key={d.device}>
                        <span style={{ display: "inline-flex", gap: 7, alignItems: "center" }}>
                          <DeviceIcon device={d.device} /> {d.device}
                        </span>
                        <strong>{d.pct}%</strong>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="mp-panel">
                <span className="mp-section-eyebrow">SOURCES</span>
                <h2 style={{ marginBottom: 14 }}>Traffic Sources</h2>
                {analytics.sourceBreakdown.length === 0 ? (
                  <p className="mp-empty">No referrer data yet.</p>
                ) : (
                  <ul className="mp-mini-list">
                    {analytics.sourceBreakdown.map((s) => (
                      <li key={s.source}>
                        <span>{s.source}</span>
                        <strong>{s.pct}%</strong>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </div>

          {/* Recent Visitors Log */}
          <section className="mp-panel">
            <div className="mp-panel-head">
              <div>
                <span className="mp-section-eyebrow">VISITOR STREAM</span>
                <h2>Recent Visitors</h2>
              </div>
            </div>

            {analytics.recentVisits.length === 0 ? (
              <p className="mp-empty">No visitors logged yet.</p>
            ) : (
              <div className="mp-table-wrap">
                <table className="mp-table">
                  <thead>
                    <tr>
                      <th>Visitor</th>
                      <th>Page</th>
                      <th>Device</th>
                      <th>Source</th>
                      <th>Time Spent</th>
                      <th>When</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analytics.recentVisits.map((v) => (
                      <tr key={v.id}>
                        <td>
                          <code>{v.visitorShort}</code>
                        </td>
                        <td>{v.pagePath}</td>
                        <td>{v.device}</td>
                        <td>{v.source}</td>
                        <td>{formatDuration(v.durationSec)}</td>
                        <td>
                          {new Date(v.createdAt).toLocaleString("en-IN", {
                            dateStyle: "short",
                            timeStyle: "short",
                          })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}

      {/* INTERNSHIPS TAB */}
      {tab === "internships" && (
        <div className="mp-content mp-light-embed">
          <DashboardInternships applications={internships} />
        </div>
      )}

      {/* INTERN PORTAL (MENTOR MANAGER) TAB */}
      {tab === "intern-portal" && (
        <MentorInternPanel
          applicants={internships}
          initialProfiles={internProfiles}
          initialAttendance={internAttendance}
          initialTasks={internTasks}
          initialAnnouncements={internAnnouncements}
        />
      )}

      {/* INQUIRIES TAB */}
      {tab === "inquiries" && (
        <div className="mp-content">
          <section className="mp-panel">
            <div className="mp-panel-head">
              <div>
                <span className="mp-section-eyebrow">LEADS &amp; CONSULTATIONS</span>
                <h2>Submitted Inquiries ({inquiries.length})</h2>
              </div>
            </div>

            {inquiries.length === 0 ? (
              <p className="mp-empty">
                No inquiries received yet. Submissions from Discuss Your Idea
                and DeCo Originals appear here.
              </p>
            ) : (
              <div className="mp-inq-list">
                {inquiries.map((inq) => (
                  <article key={inq.id} className="mp-inq-card">
                    <div className="mp-inq-top">
                      <div>
                        <strong>{inq.name}</strong>
                        <span className="mp-inq-biz">{inq.business}</span>
                      </div>
                      <span className="mp-inq-date">
                        {new Date(inq.created_at).toLocaleString("en-IN", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </span>
                    </div>
                    <p>{inq.idea}</p>
                    <a
                      href={`https://wa.me/${inq.whatsapp.replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mp-inq-wa"
                    >
                      WhatsApp: {inq.whatsapp} ↗
                    </a>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
