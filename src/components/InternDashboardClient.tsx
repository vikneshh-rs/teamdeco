"use client";

import React, { useEffect, useState } from "react";
import {
  Briefcase,
  CalendarDays,
  CheckCircle2,
  Clock,
  ExternalLink,
  Hourglass,
  LogIn,
  LogOut,
  Megaphone,
  MessageSquareText,
  NotebookPen,
  Play,
  Square,
  UserCheck,
} from "lucide-react";
import type {
  InternAnnouncement,
  InternAttendanceRecord,
  InternProfile,
  InternTask,
  TaskStatus,
} from "@/lib/intern-store";
import {
  internClockInAction,
  internClockOutAction,
  internSaveBriefAction,
  internUpdateTaskStatusAction,
  logoutInternAction,
} from "@/app/intern/actions";

function formatIstTime(iso?: string | null): string {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(new Date(iso));
  } catch {
    return "—";
  }
}

function formatDurationMinutes(mins?: number | null): string {
  if (!mins || mins <= 0) return "—";
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function formatElapsed(clockInIso: string, nowMs: number): string {
  const diffSec = Math.max(0, Math.floor((nowMs - new Date(clockInIso).getTime()) / 1000));
  const h = Math.floor(diffSec / 3600);
  const m = Math.floor((diffSec % 3600) / 60);
  const s = diffSec % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function InternDashboardClient({
  profile,
  initialToday,
  initialHistory,
  initialTasks,
  announcements,
  todayDate,
}: {
  profile: InternProfile;
  initialToday: InternAttendanceRecord | null;
  initialHistory: InternAttendanceRecord[];
  initialTasks: InternTask[];
  announcements: InternAnnouncement[];
  todayDate: string;
}) {
  const [today, setToday] = useState<InternAttendanceRecord | null>(initialToday);
  const [history, setHistory] = useState<InternAttendanceRecord[]>(initialHistory);
  const [tasks, setTasks] = useState<InternTask[]>(initialTasks);
  const [brief, setBrief] = useState(initialToday?.daily_brief || "");
  const [blockers, setBlockers] = useState(initialToday?.blockers || "");
  const [busy, setBusy] = useState<"in" | "out" | "brief" | null>(null);
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    setToday(initialToday);
    setHistory(initialHistory);
    setTasks(initialTasks);
    if (initialToday?.daily_brief && !brief) setBrief(initialToday.daily_brief);
    if (initialToday?.blockers && !blockers) setBlockers(initialToday.blockers);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialToday, initialHistory, initialTasks]);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const flash = (type: "ok" | "err", text: string) => {
    setNotice({ type, text });
    window.setTimeout(() => {
      setNotice((curr) => (curr?.text === text ? null : curr));
    }, 4500);
  };

  const liveClockStr = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  }).format(new Date(nowMs));

  const isClockedIn = Boolean(today && !today.clock_out_at);
  const isDayComplete = Boolean(today && today.clock_out_at);
  const totalDaysLogged = history.length;
  const totalHoursLogged = (
    history.reduce((sum, r) => sum + (r.total_minutes || 0), 0) / 60
  ).toFixed(1);

  const initials = profile.name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");

  const handleClockIn = async () => {
    setBusy("in");
    try {
      const res = await internClockInAction();
      if (!res.ok) {
        flash("err", res.error || "Unable to clock in.");
      } else {
        const nowIso = new Date().toISOString();
        const optimistic: InternAttendanceRecord = {
          id: "temp-" + Date.now(),
          intern_id: profile.intern_id,
          work_date: todayDate,
          clock_in_at: nowIso,
          clock_out_at: null,
          total_minutes: null,
          daily_brief: null,
          blockers: null,
          mentor_feedback: null,
          created_at: nowIso,
          updated_at: nowIso,
        };
        setToday(optimistic);
        setHistory((h) => [optimistic, ...h.filter((r) => r.work_date !== todayDate)]);
        flash("ok", "Clocked in! Attendance started for today.");
      }
    } finally {
      setBusy(null);
    }
  };

  const handleClockOut = async () => {
    setBusy("out");
    try {
      const res = await internClockOutAction({ brief, blockers });
      if (!res.ok) {
        flash("err", res.error || "Unable to clock out.");
      } else {
        const nowIso = new Date().toISOString();
        if (today) {
          const mins = Math.max(
            1,
            Math.round((Date.now() - new Date(today.clock_in_at).getTime()) / 60000)
          );
          const updated: InternAttendanceRecord = {
            ...today,
            clock_out_at: nowIso,
            total_minutes: mins,
            daily_brief: brief.trim() || today.daily_brief,
            blockers: blockers.trim() || today.blockers,
            updated_at: nowIso,
          };
          setToday(updated);
          setHistory((h) =>
            h.map((r) => (r.work_date === todayDate ? updated : r))
          );
        }
        flash("ok", "Clocked out! Today's attendance and brief are saved.");
      }
    } finally {
      setBusy(null);
    }
  };

  const handleSaveBrief = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy("brief");
    try {
      const res = await internSaveBriefAction({ brief, blockers });
      if (!res.ok) {
        flash("err", res.error || "Could not save daily brief.");
      } else {
        const nowIso = new Date().toISOString();
        setToday((curr) =>
          curr
            ? { ...curr, daily_brief: brief.trim(), blockers: blockers.trim() || null, updated_at: nowIso }
            : {
                id: "temp-" + Date.now(),
                intern_id: profile.intern_id,
                work_date: todayDate,
                clock_in_at: nowIso,
                clock_out_at: null,
                total_minutes: null,
                daily_brief: brief.trim(),
                blockers: blockers.trim() || null,
                mentor_feedback: null,
                created_at: nowIso,
                updated_at: nowIso,
              }
        );
        flash("ok", "Daily brief saved for mentor review.");
      }
    } finally {
      setBusy(null);
    }
  };

  const handleTaskStatus = async (taskId: string, nextStatus: TaskStatus) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: nextStatus } : t))
    );
    await internUpdateTaskStatusAction({ taskId, status: nextStatus });
  };

  const isWaiting = profile.status === "waiting" || !profile.project_title;

  return (
    <div className="ip-shell">
      {/* Header */}
      <header className="ip-topbar">
        <div className="ip-user-block">
          {profile.photo_data ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={profile.photo_data}
              alt={profile.name}
              className="ip-avatar-img"
            />
          ) : (
            <div className="ip-avatar-fallback">{initials || "IN"}</div>
          )}
          <div>
            <div className="ip-user-meta">
              <span className="ip-id-badge">{profile.intern_id}</span>
              <span className="ip-domain-pill">{profile.domain}</span>
              {profile.duration && (
                <span className="ip-duration-pill">{profile.duration}</span>
              )}
            </div>
            <h1>{profile.name}</h1>
          </div>
        </div>

        <div className="ip-top-actions">
          <div className="ip-mini-stat">
            <span>{totalDaysLogged}</span>
            <small>Days</small>
          </div>
          <div className="ip-mini-stat">
            <span>{totalHoursLogged}h</span>
            <small>Logged</small>
          </div>
          <form action={logoutInternAction}>
            <button type="submit" className="mp-ghost-btn">
              <LogOut size={14} />
              <span>Sign out</span>
            </button>
          </form>
        </div>
      </header>

      {/* Notice toast */}
      {notice && (
        <div
          className={`ip-toast ${notice.type === "err" ? "is-err" : "is-ok"}`}
          role="status"
        >
          <CheckCircle2 size={16} />
          <span>{notice.text}</span>
        </div>
      )}

      {/* Project Assignment Status Card */}
      <section className={`ip-card ip-project-card ${isWaiting ? "is-waiting" : ""}`}>
        <div className="ip-project-icon">
          {isWaiting ? <Hourglass size={22} /> : <Briefcase size={22} />}
        </div>
        <div className="ip-project-body">
          <div className="ip-project-eyebrow">
            <span className={`ip-status-dot ${profile.status}`} />
            {isWaiting
              ? "STATUS · WAITING FOR PROJECT ASSIGNMENT"
              : `PROJECT · ${profile.status.toUpperCase()}`}
          </div>
          <h2>
            {isWaiting
              ? "Waiting to be assigned a project"
              : profile.project_title}
          </h2>
          <p>
            {isWaiting
              ? "Your mentor is preparing your project, tasks, and resources. Until then, please clock in daily, clock out when done, and log your daily brief below."
              : profile.project_brief ||
                "Your project is live. Check your tasks and mentor updates below."}
          </p>
          {(profile.mentor_name || profile.mentor_notes) && (
            <div className="ip-mentor-strip">
              {profile.mentor_name && (
                <span>
                  <UserCheck size={14} /> Mentor: <strong>{profile.mentor_name}</strong>
                </span>
              )}
              {profile.mentor_notes && (
                <span className="ip-mentor-note">{profile.mentor_notes}</span>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Main 2-column grid: Attendance + Daily Brief */}
      <div className="ip-grid-2">
        {/* Daily Attendance */}
        <section className="ip-card">
          <div className="ip-card-head">
            <div>
              <span className="mp-section-eyebrow">DAILY ATTENDANCE</span>
              <h3>
                <Clock size={17} /> {todayDate}
              </h3>
            </div>
            <span className="ip-live-clock">{liveClockStr} IST</span>
          </div>

          <div className="ip-att-status-box">
            {isDayComplete ? (
              <>
                <span className="ip-att-pill is-done">Day Complete</span>
                <div className="ip-att-big">
                  {formatDurationMinutes(today?.total_minutes)}
                </div>
                <p>
                  In: <strong>{formatIstTime(today?.clock_in_at)}</strong> · Out:{" "}
                  <strong>{formatIstTime(today?.clock_out_at)}</strong>
                </p>
              </>
            ) : isClockedIn && today ? (
              <>
                <span className="ip-att-pill is-live">● Clocked In</span>
                <div className="ip-att-big ip-timer-mono">
                  {formatElapsed(today.clock_in_at, nowMs)}
                </div>
                <p>
                  Started at <strong>{formatIstTime(today.clock_in_at)} IST</strong>
                </p>
              </>
            ) : (
              <>
                <span className="ip-att-pill is-idle">Not Clocked In</span>
                <div className="ip-att-big">00:00:00</div>
                <p>Click below to start today&apos;s attendance record.</p>
              </>
            )}
          </div>

          <div className="ip-att-actions">
            {!today && (
              <button
                type="button"
                className="ip-btn-primary"
                onClick={() => void handleClockIn()}
                disabled={busy === "in"}
              >
                <LogIn size={16} />
                <span>{busy === "in" ? "Clocking in…" : "Clock In for Today"}</span>
              </button>
            )}
            {isClockedIn && (
              <button
                type="button"
                className="ip-btn-danger"
                onClick={() => void handleClockOut()}
                disabled={busy === "out"}
              >
                <Square size={15} />
                <span>{busy === "out" ? "Saving & clocking out…" : "Clock Out & Save"}</span>
              </button>
            )}
            {isDayComplete && (
              <div className="ip-done-note">
                <CheckCircle2 size={15} />
                <span>Today&apos;s attendance is logged. You can still update your brief.</span>
              </div>
            )}
          </div>
        </section>

        {/* Daily Work Brief */}
        <section className="ip-card">
          <div className="ip-card-head">
            <div>
              <span className="mp-section-eyebrow">DAILY WORK LOG</span>
              <h3>
                <NotebookPen size={17} /> Today&apos;s Brief
              </h3>
            </div>
            {today?.daily_brief && (
              <span className="ip-att-pill is-done">Saved</span>
            )}
          </div>

          <form onSubmit={handleSaveBrief} className="ip-brief-form">
            <label htmlFor="ip-brief">
              What did you work on or learn today?
            </label>
            <textarea
              id="ip-brief"
              rows={4}
              placeholder="Write a clear summary of tasks completed, modules studied, experiments run, or code pushed today..."
              value={brief}
              onChange={(e) => setBrief(e.target.value)}
              required
            />

            <label htmlFor="ip-blockers">Blockers / Questions for Mentor (optional)</label>
            <input
              id="ip-blockers"
              type="text"
              placeholder="Any doubts, blockers, or next steps?"
              value={blockers}
              onChange={(e) => setBlockers(e.target.value)}
            />

            <button
              type="submit"
              className="ip-btn-primary"
              disabled={busy === "brief" || brief.trim().length < 5}
            >
              <Play size={14} />
              <span>{busy === "brief" ? "Saving…" : "Save Daily Brief"}</span>
            </button>
          </form>

          {today?.mentor_feedback && (
            <div className="ip-feedback-box">
              <MessageSquareText size={15} />
              <div>
                <strong>Mentor Feedback</strong>
                <p>{today.mentor_feedback}</p>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Mentor Board: Tasks + Announcements */}
      <div className="ip-grid-2">
        <section className="ip-card">
          <div className="ip-card-head">
            <div>
              <span className="mp-section-eyebrow">MENTOR BOARD</span>
              <h3>Assigned Tasks ({tasks.length})</h3>
            </div>
          </div>

          {tasks.length === 0 ? (
            <p className="ip-empty">
              No tasks assigned yet. Your mentor will add tasks here soon.
            </p>
          ) : (
            <div className="ip-task-list">
              {tasks.map((task) => (
                <div key={task.id} className={`ip-task-item is-${task.status}`}>
                  <div className="ip-task-main">
                    <strong>{task.title}</strong>
                    {task.details && <p>{task.details}</p>}
                    {task.due_date && (
                      <small>
                        <CalendarDays size={12} /> Due {task.due_date}
                      </small>
                    )}
                  </div>
                  <select
                    aria-label={`Status for ${task.title}`}
                    value={task.status}
                    onChange={(e) =>
                      void handleTaskStatus(task.id, e.target.value as TaskStatus)
                    }
                    className="ip-task-select"
                  >
                    <option value="todo">To Do</option>
                    <option value="in_progress">In Progress</option>
                    <option value="done">Done</option>
                  </select>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="ip-card">
          <div className="ip-card-head">
            <div>
              <span className="mp-section-eyebrow">UPDATES &amp; RESOURCES</span>
              <h3>
                <Megaphone size={16} /> From Mentor ({announcements.length})
              </h3>
            </div>
          </div>

          {announcements.length === 0 ? (
            <p className="ip-empty">
              No mentor notes or resources yet. Check back here for links,
              guides, and announcements.
            </p>
          ) : (
            <div className="ip-ann-list">
              {announcements.map((note) => (
                <article key={note.id} className="ip-ann-item">
                  <div className="ip-ann-head">
                    <strong>{note.title}</strong>
                    <small>{note.created_at.slice(0, 10)}</small>
                  </div>
                  <p>{note.body}</p>
                  {note.link_url && (
                    <a
                      href={note.link_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ip-ann-link"
                    >
                      Open resource <ExternalLink size={12} />
                    </a>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Attendance History */}
      <section className="ip-card">
        <div className="ip-card-head">
          <div>
            <span className="mp-section-eyebrow">ATTENDANCE &amp; LOG HISTORY</span>
            <h3>Your Daily Records ({history.length})</h3>
          </div>
        </div>

        {history.length === 0 ? (
          <p className="ip-empty">
            No attendance records yet. Clock in above to log your first day.
          </p>
        ) : (
          <div className="ip-table-wrap">
            <table className="ip-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Clock In</th>
                  <th>Clock Out</th>
                  <th>Hours</th>
                  <th>Daily Brief</th>
                  <th>Mentor Feedback</th>
                </tr>
              </thead>
              <tbody>
                {history.map((row) => (
                  <tr key={row.id}>
                    <td className="ip-nowrap">
                      <strong>{row.work_date}</strong>
                    </td>
                    <td className="ip-nowrap">{formatIstTime(row.clock_in_at)}</td>
                    <td className="ip-nowrap">{formatIstTime(row.clock_out_at)}</td>
                    <td className="ip-nowrap">
                      {row.clock_out_at
                        ? formatDurationMinutes(row.total_minutes)
                        : "Active"}
                    </td>
                    <td className="ip-brief-cell">
                      {row.daily_brief || <span className="ip-muted">—</span>}
                      {row.blockers && (
                        <div className="ip-blocker-tag">Note: {row.blockers}</div>
                      )}
                    </td>
                    <td className="ip-brief-cell">
                      {row.mentor_feedback ? (
                        <span className="ip-fb-pill">{row.mentor_feedback}</span>
                      ) : (
                        <span className="ip-muted">Pending</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
