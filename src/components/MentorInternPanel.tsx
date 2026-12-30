"use client";

import React, { useState } from "react";
import {
  Briefcase,
  Check,
  Clock,
  Copy,
  Megaphone,
  MessageSquareText,
  Plus,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import type { InternshipApplication } from "@/lib/internship-store";
import type {
  InternAnnouncement,
  InternAttendanceRecord,
  InternProfile,
  InternStatus,
  InternTask,
} from "@/lib/intern-store";
import {
  mentorAddAnnouncementAction,
  mentorAddTaskAction,
  mentorDeleteAnnouncementAction,
  mentorDeleteInternAction,
  mentorDeleteTaskAction,
  mentorEnrollInternAction,
  mentorSaveFeedbackAction,
} from "@/app/cxo/intern-actions";

function formatIst(iso?: string | null): string {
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

export function MentorInternPanel({
  applicants,
  initialProfiles,
  initialAttendance,
  initialTasks,
  initialAnnouncements,
}: {
  applicants: InternshipApplication[];
  initialProfiles: InternProfile[];
  initialAttendance: InternAttendanceRecord[];
  initialTasks: InternTask[];
  initialAnnouncements: InternAnnouncement[];
}) {
  const [profiles, setProfiles] = useState<InternProfile[]>(initialProfiles);
  const [attendance, setAttendance] =
    useState<InternAttendanceRecord[]>(initialAttendance);
  const [tasks, setTasks] = useState<InternTask[]>(initialTasks);
  const [announcements, setAnnouncements] =
    useState<InternAnnouncement[]>(initialAnnouncements);

  const [selectedId, setSelectedId] = useState<string>(
    initialProfiles[0]?.intern_id || ""
  );
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Enroll / add new intern form
  const [newId, setNewId] = useState("");
  const [newName, setNewName] = useState("");
  const [newDomain, setNewDomain] = useState("Web Development");
  const [newDuration, setNewDuration] = useState("1 Month");

  // Assignment form (for selected intern)
  const selected = profiles.find((p) => p.intern_id === selectedId) || null;
  const [editStatus, setEditStatus] = useState<InternStatus>(
    selected?.status || "waiting"
  );
  const [editProject, setEditProject] = useState(selected?.project_title || "");
  const [editBrief, setEditBrief] = useState(selected?.project_brief || "");
  const [editMentor, setEditMentor] = useState(selected?.mentor_name || "");
  const [editNotes, setEditNotes] = useState(selected?.mentor_notes || "");

  // New task form
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDetails, setTaskDetails] = useState("");
  const [taskDue, setTaskDue] = useState("");

  // New announcement form
  const [annScope, setAnnScope] = useState<"all" | "selected">("all");
  const [annTitle, setAnnTitle] = useState("");
  const [annBody, setAnnBody] = useState("");
  const [annLink, setAnnLink] = useState("");

  // Feedback drafts keyed by attendance id
  const [fbDrafts, setFbDrafts] = useState<Record<string, string>>({});

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((c) => (c === msg ? null : c)), 3500);
  };

  const selectIntern = (p: InternProfile) => {
    setSelectedId(p.intern_id);
    setEditStatus(p.status);
    setEditProject(p.project_title || "");
    setEditBrief(p.project_brief || "");
    setEditMentor(p.mentor_name || "");
    setEditNotes(p.mentor_notes || "");
  };

  const unenrolledApplicants = applicants.filter(
    (app) => !profiles.some((p) => p.intern_id === app.id.toUpperCase())
  );

  const handleEnrollApplicant = async (app: InternshipApplication) => {
    const res = await mentorEnrollInternAction({
      intern_id: app.id,
      name: app.name,
      domain: app.domain,
      duration: app.duration,
      college: app.college,
      contact: app.contact,
      photo_data: app.photo_data || null,
      status: "waiting",
    });
    if (res.ok && res.intern) {
      setProfiles((prev) => [res.intern!, ...prev.filter((p) => p.intern_id !== res.intern!.intern_id)]);
      selectIntern(res.intern);
      const firstPw = app.name.trim().split(/\s+/)[0].toLowerCase();
      notify(`${app.name} enrolled! Login: ${app.id} / password: "${firstPw}"`);
    }
  };

  const handleCreateManual = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await mentorEnrollInternAction({
      intern_id: newId,
      name: newName,
      domain: newDomain,
      duration: newDuration,
      status: "waiting",
    });
    if (res.ok && res.intern) {
      setProfiles((prev) => [res.intern!, ...prev.filter((p) => p.intern_id !== res.intern!.intern_id)]);
      selectIntern(res.intern);
      setNewId("");
      setNewName("");
      notify(`Intern ${res.intern.intern_id} added to portal.`);
    }
  };

  const handleSaveAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    const res = await mentorEnrollInternAction({
      intern_id: selected.intern_id,
      name: selected.name,
      domain: selected.domain,
      duration: selected.duration,
      college: selected.college,
      contact: selected.contact,
      photo_data: selected.photo_data,
      status: editStatus,
      project_title: editProject.trim() || null,
      project_brief: editBrief.trim() || null,
      mentor_name: editMentor.trim() || null,
      mentor_notes: editNotes.trim() || null,
    });
    if (res.ok && res.intern) {
      setProfiles((prev) =>
        prev.map((p) => (p.intern_id === res.intern!.intern_id ? res.intern! : p))
      );
      notify(`Updated ${selected.name}'s project & mentor details.`);
    }
  };

  const handleRemoveIntern = async (internId: string) => {
    await mentorDeleteInternAction(internId);
    const next = profiles.filter((p) => p.intern_id !== internId);
    setProfiles(next);
    setAttendance((a) => a.filter((r) => r.intern_id !== internId));
    setTasks((t) => t.filter((r) => r.intern_id !== internId));
    if (selectedId === internId) {
      if (next[0]) selectIntern(next[0]);
      else setSelectedId("");
    }
    notify(`Removed ${internId} from Intern Portal.`);
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    const res = await mentorAddTaskAction({
      intern_id: selected.intern_id,
      title: taskTitle,
      details: taskDetails,
      due_date: taskDue,
    });
    if (res.ok && res.task) {
      setTasks((prev) => [res.task!, ...prev]);
      setTaskTitle("");
      setTaskDetails("");
      setTaskDue("");
      notify("Task assigned.");
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    await mentorDeleteTaskAction(taskId);
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  const handleAddAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await mentorAddAnnouncementAction({
      intern_id: annScope === "selected" && selected ? selected.intern_id : null,
      title: annTitle,
      body: annBody,
      link_url: annLink,
    });
    if (res.ok && res.announcement) {
      setAnnouncements((prev) => [res.announcement!, ...prev]);
      setAnnTitle("");
      setAnnBody("");
      setAnnLink("");
      notify("Update posted to Intern Portal.");
    }
  };

  const handleDeleteAnnouncement = async (id: string) => {
    await mentorDeleteAnnouncementAction(id);
    setAnnouncements((prev) => prev.filter((n) => n.id !== id));
  };

  const handleSaveFeedback = async (attId: string) => {
    const text = fbDrafts[attId] ?? "";
    await mentorSaveFeedbackAction(attId, text);
    setAttendance((prev) =>
      prev.map((a) => (a.id === attId ? { ...a, mentor_feedback: text.trim() || null } : a))
    );
    notify("Feedback saved on daily log.");
  };

  const selectedLogs = attendance.filter((a) => a.intern_id === selectedId);
  const selectedTasks = tasks.filter((t) => t.intern_id === selectedId);

  const copyPortalUrl = () => {
    const url = `${window.location.origin}/intern`;
    void navigator.clipboard.writeText(url);
    setCopiedUrl(true);
    window.setTimeout(() => setCopiedUrl(false), 2000);
  };

  return (
    <div className="mp-content ip-mentor-wrap">
      {toast && <div className="ip-mentor-toast">{toast}</div>}

      {/* Top link strip */}
      <div className="mp-panel ip-mentor-strip-card">
        <div>
          <span className="mp-section-eyebrow">INTERN PORTAL URL</span>
          <h3>
            <code>/intern</code> — Share this with enrolled interns
          </h3>
          <p className="mp-muted-sm">
            Interns sign in using their <strong>Intern ID</strong> and their{" "}
            <strong>first name in lowercase</strong> as password.
          </p>
        </div>
        <button type="button" className="mp-ghost-btn" onClick={copyPortalUrl}>
          {copiedUrl ? <Check size={14} /> : <Copy size={14} />}
          <span>{copiedUrl ? "Copied!" : "Copy /intern link"}</span>
        </button>
      </div>

      {/* Quick enroll + Manual create */}
      <div className="mp-two-col">
        <div className="mp-panel">
          <div className="mp-panel-head">
            <div>
              <span className="mp-section-eyebrow">ONE-CLICK ENROLL</span>
              <h3>
                <UserPlus size={15} /> From Internship Applications ({unenrolledApplicants.length})
              </h3>
            </div>
          </div>
          {unenrolledApplicants.length === 0 ? (
            <p className="mp-empty">
              All current applicants are enrolled (or no applications submitted yet).
            </p>
          ) : (
            <div className="ip-mentor-list">
              {unenrolledApplicants.slice(0, 8).map((app) => (
                <div key={app.id} className="ip-mentor-enroll-row">
                  <div>
                    <strong>{app.name}</strong>
                    <small>
                      <code>{app.id}</code> · {app.domain}
                    </small>
                  </div>
                  <button
                    type="button"
                    className="ip-btn-sm"
                    onClick={() => void handleEnrollApplicant(app)}
                  >
                    <Plus size={13} /> Enroll
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mp-panel">
          <div className="mp-panel-head">
            <div>
              <span className="mp-section-eyebrow">ADD MANUALLY</span>
              <h3>
                <Users size={15} /> Create Intern Account
              </h3>
            </div>
          </div>
          <form onSubmit={handleCreateManual} className="ip-mentor-form">
            <div className="ip-mentor-form-row">
              <input
                type="text"
                placeholder="Intern ID (e.g. INT-101)"
                value={newId}
                onChange={(e) => setNewId(e.target.value.toUpperCase())}
                required
              />
              <input
                type="text"
                placeholder="Full Name (password = first name lowercase)"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                required
              />
            </div>
            <div className="ip-mentor-form-row">
              <input
                type="text"
                placeholder="Domain"
                value={newDomain}
                onChange={(e) => setNewDomain(e.target.value)}
                required
              />
              <input
                type="text"
                placeholder="Duration (e.g. 2 Months)"
                value={newDuration}
                onChange={(e) => setNewDuration(e.target.value)}
              />
            </div>
            <button type="submit" className="ip-btn-primary">
              <Plus size={14} /> Add Intern
            </button>
          </form>
        </div>
      </div>

      {/* Active Interns Selector + Selected Intern Manager */}
      <div className="ip-mentor-main">
        <aside className="mp-panel ip-mentor-sidebar">
          <div className="mp-panel-head">
            <div>
              <span className="mp-section-eyebrow">ENROLLED INTERNS</span>
              <h3>{profiles.length} Active</h3>
            </div>
          </div>
          {profiles.length === 0 ? (
            <p className="mp-empty">Enroll an applicant or create an intern above.</p>
          ) : (
            <div className="ip-mentor-roster">
              {profiles.map((p) => (
                <button
                  key={p.intern_id}
                  type="button"
                  onClick={() => selectIntern(p)}
                  className={`ip-roster-btn ${
                    selectedId === p.intern_id ? "is-active" : ""
                  }`}
                >
                  <div>
                    <strong>{p.name}</strong>
                    <small>
                      {p.intern_id} · {p.domain}
                    </small>
                  </div>
                  <span className={`ip-status-pill is-${p.status}`}>{p.status}</span>
                </button>
              ))}
            </div>
          )}
        </aside>

        <div className="ip-mentor-detail">
          {!selected ? (
            <div className="mp-panel">
              <p className="mp-empty">
                Select an intern on the left to assign projects, add tasks, review
                attendance, and leave mentor feedback.
              </p>
            </div>
          ) : (
            <>
              {/* Project Assignment & Mentor Notes */}
              <div className="mp-panel">
                <div className="mp-panel-head">
                  <div>
                    <span className="mp-section-eyebrow">
                      {selected.intern_id} · {selected.domain}
                    </span>
                    <h3>
                      <Briefcase size={16} /> Project &amp; Mentor Assignment — {selected.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    className="ip-icon-del"
                    title="Remove intern from portal"
                    onClick={() => void handleRemoveIntern(selected.intern_id)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                <form onSubmit={handleSaveAssignment} className="ip-mentor-form">
                  <div className="ip-mentor-form-row">
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value as InternStatus)}
                    >
                      <option value="waiting">Waiting for Project</option>
                      <option value="assigned">Assigned</option>
                      <option value="active">Active</option>
                      <option value="completed">Completed</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Mentor Name"
                      value={editMentor}
                      onChange={(e) => setEditMentor(e.target.value)}
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Project Title (leave blank while waiting)"
                    value={editProject}
                    onChange={(e) => setEditProject(e.target.value)}
                  />
                  <textarea
                    rows={2}
                    placeholder="Project description / goals"
                    value={editBrief}
                    onChange={(e) => setEditBrief(e.target.value)}
                  />
                  <input
                    type="text"
                    placeholder="Mentor note (shown on intern's project card)"
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                  />
                  <button type="submit" className="ip-btn-primary">
                    Save Assignment
                  </button>
                </form>
              </div>

              {/* Tasks */}
              <div className="mp-panel">
                <div className="mp-panel-head">
                  <div>
                    <span className="mp-section-eyebrow">ASSIGNED TASKS</span>
                    <h3>Tasks for {selected.name} ({selectedTasks.length})</h3>
                  </div>
                </div>
                <form onSubmit={handleAddTask} className="ip-mentor-form">
                  <div className="ip-mentor-form-row">
                    <input
                      type="text"
                      placeholder="Task title"
                      value={taskTitle}
                      onChange={(e) => setTaskTitle(e.target.value)}
                      required
                    />
                    <input
                      type="date"
                      value={taskDue}
                      onChange={(e) => setTaskDue(e.target.value)}
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Details / instructions (optional)"
                    value={taskDetails}
                    onChange={(e) => setTaskDetails(e.target.value)}
                  />
                  <button type="submit" className="ip-btn-sm">
                    <Plus size={13} /> Assign Task
                  </button>
                </form>

                {selectedTasks.length > 0 && (
                  <div className="ip-mentor-list" style={{ marginTop: 14 }}>
                    {selectedTasks.map((t) => (
                      <div key={t.id} className="ip-mentor-enroll-row">
                        <div>
                          <strong>{t.title}</strong>
                          <small>
                            {t.status.replace("_", " ").toUpperCase()}
                            {t.due_date ? ` · Due ${t.due_date}` : ""}
                          </small>
                        </div>
                        <button
                          type="button"
                          className="ip-icon-del"
                          onClick={() => void handleDeleteTask(t.id)}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Attendance & Daily Briefs + Feedback */}
              <div className="mp-panel">
                <div className="mp-panel-head">
                  <div>
                    <span className="mp-section-eyebrow">ATTENDANCE &amp; DAILY BRIEFS</span>
                    <h3>
                      <Clock size={16} /> Logs ({selectedLogs.length})
                    </h3>
                  </div>
                </div>
                {selectedLogs.length === 0 ? (
                  <p className="mp-empty">No attendance logs recorded for {selected.name} yet.</p>
                ) : (
                  <div className="ip-mentor-logs">
                    {selectedLogs.map((log) => (
                      <article key={log.id} className="ip-mentor-log-card">
                        <div className="ip-mentor-log-head">
                          <strong>{log.work_date}</strong>
                          <span>
                            In {formatIst(log.clock_in_at)} · Out {formatIst(log.clock_out_at)}
                            {log.total_minutes ? ` · ${Math.floor(log.total_minutes / 60)}h ${log.total_minutes % 60}m` : ""}
                          </span>
                        </div>
                        <p className="ip-mentor-log-brief">
                          {log.daily_brief || "No daily brief submitted yet."}
                        </p>
                        {log.blockers && (
                          <div className="ip-blocker-tag">Blockers: {log.blockers}</div>
                        )}
                        <div className="ip-mentor-fb-row">
                          <MessageSquareText size={14} />
                          <input
                            type="text"
                            placeholder="Write mentor feedback for this day..."
                            value={fbDrafts[log.id] ?? log.mentor_feedback ?? ""}
                            onChange={(e) =>
                              setFbDrafts((prev) => ({ ...prev, [log.id]: e.target.value }))
                            }
                          />
                          <button
                            type="button"
                            className="ip-btn-sm"
                            onClick={() => void handleSaveFeedback(log.id)}
                          >
                            Save
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Announcements & Resources */}
      <div className="mp-panel">
        <div className="mp-panel-head">
          <div>
            <span className="mp-section-eyebrow">MENTOR ANNOUNCEMENTS &amp; RESOURCES</span>
            <h3>
              <Megaphone size={15} /> Post Update ({announcements.length})
            </h3>
          </div>
        </div>
        <form onSubmit={handleAddAnnouncement} className="ip-mentor-form">
          <div className="ip-mentor-form-row">
            <select
              value={annScope}
              onChange={(e) => setAnnScope(e.target.value as "all" | "selected")}
            >
              <option value="all">Broadcast to all interns</option>
              {selected && (
                <option value="selected">Only {selected.name} ({selected.intern_id})</option>
              )}
            </select>
            <input
              type="text"
              placeholder="Resource link URL (optional)"
              value={annLink}
              onChange={(e) => setAnnLink(e.target.value)}
            />
          </div>
          <input
            type="text"
            placeholder="Headline"
            value={annTitle}
            onChange={(e) => setAnnTitle(e.target.value)}
            required
          />
          <textarea
            rows={2}
            placeholder="Write an announcement, note, or instructions..."
            value={annBody}
            onChange={(e) => setAnnBody(e.target.value)}
            required
          />
          <button type="submit" className="ip-btn-sm">
            <Plus size={13} /> Post Update
          </button>
        </form>

        {announcements.length > 0 && (
          <div className="ip-mentor-list" style={{ marginTop: 14 }}>
            {announcements.map((a) => (
              <div key={a.id} className="ip-mentor-enroll-row">
                <div>
                  <strong>{a.title}</strong>
                  <small>
                    {a.intern_id ? `For ${a.intern_id}` : "All Interns"} · {a.body}
                  </small>
                </div>
                <button
                  type="button"
                  className="ip-icon-del"
                  onClick={() => void handleDeleteAnnouncement(a.id)}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
