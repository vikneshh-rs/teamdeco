import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { normalizeInternId } from "@/lib/intern-auth";

export type InternStatus = "waiting" | "assigned" | "active" | "completed";
export type TaskStatus = "todo" | "in_progress" | "done";

export interface InternProfile {
  intern_id: string;
  name: string;
  domain: string;
  duration?: string | null;
  college?: string | null;
  contact?: string | null;
  photo_data?: string | null;
  status: InternStatus;
  project_title?: string | null;
  project_brief?: string | null;
  mentor_name?: string | null;
  mentor_notes?: string | null;
  created_at: string;
  updated_at: string;
}

export interface InternAttendanceRecord {
  id: string;
  intern_id: string;
  work_date: string; // YYYY-MM-DD in IST
  clock_in_at: string;
  clock_out_at?: string | null;
  total_minutes?: number | null;
  daily_brief?: string | null;
  blockers?: string | null;
  mentor_feedback?: string | null;
  created_at: string;
  updated_at: string;
}

export interface InternTask {
  id: string;
  intern_id: string;
  title: string;
  details?: string | null;
  status: TaskStatus;
  due_date?: string | null;
  created_at: string;
}

export interface InternAnnouncement {
  id: string;
  intern_id?: string | null; // null = broadcast to all interns
  title: string;
  body: string;
  link_url?: string | null;
  created_at: string;
}

interface LocalInternDb {
  profiles: InternProfile[];
  attendance: InternAttendanceRecord[];
  tasks: InternTask[];
  announcements: InternAnnouncement[];
}

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "intern-portal.json");

/** Current calendar date in IST (Asia/Kolkata) as YYYY-MM-DD */
export function getIstDateString(date = new Date()): string {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return formatter.format(date);
}

async function readLocalDb(): Promise<LocalInternDb> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return {
      profiles: Array.isArray(parsed.profiles) ? parsed.profiles : [],
      attendance: Array.isArray(parsed.attendance) ? parsed.attendance : [],
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
      announcements: Array.isArray(parsed.announcements) ? parsed.announcements : [],
    };
  } catch {
    return { profiles: [], attendance: [], tasks: [], announcements: [] };
  }
}

async function writeLocalDb(db: LocalInternDb) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(db, null, 2), "utf8");
}

function getDb() {
  return createAdminClient();
}

/* =========================================================
   PROFILES
   ========================================================= */

export async function getInternProfile(
  rawId: string
): Promise<InternProfile | null> {
  const internId = normalizeInternId(rawId);
  if (!internId) return null;

  const supabase = getDb();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("intern_profiles")
        .select("*")
        .eq("intern_id", internId)
        .maybeSingle();
      if (!error && data) return data as InternProfile;
      if (error) console.warn("Supabase getInternProfile warning:", error.message);
    } catch (err) {
      console.warn("Supabase getInternProfile error:", err);
    }
  }

  const db = await readLocalDb();
  return db.profiles.find((p) => p.intern_id === internId) || null;
}

export async function listInternProfiles(): Promise<InternProfile[]> {
  const supabase = getDb();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("intern_profiles")
        .select("*")
        .order("created_at", { ascending: false });
      if (!error && data) return data as InternProfile[];
      if (error) console.warn("Supabase listInternProfiles warning:", error.message);
    } catch (err) {
      console.warn("Supabase listInternProfiles error:", err);
    }
  }

  const db = await readLocalDb();
  return db.profiles.sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function upsertInternProfile(input: {
  intern_id: string;
  name: string;
  domain: string;
  duration?: string | null;
  college?: string | null;
  contact?: string | null;
  photo_data?: string | null;
  status?: InternStatus;
  project_title?: string | null;
  project_brief?: string | null;
  mentor_name?: string | null;
  mentor_notes?: string | null;
}): Promise<InternProfile> {
  const now = new Date().toISOString();
  const internId = normalizeInternId(input.intern_id);
  const existing = await getInternProfile(internId);

  const record: InternProfile = {
    intern_id: internId,
    name: input.name.trim(),
    domain: input.domain.trim(),
    duration: input.duration ?? existing?.duration ?? null,
    college: input.college ?? existing?.college ?? null,
    contact: input.contact ?? existing?.contact ?? null,
    photo_data: input.photo_data ?? existing?.photo_data ?? null,
    status: input.status ?? existing?.status ?? "waiting",
    project_title:
      input.project_title !== undefined
        ? input.project_title
        : existing?.project_title ?? null,
    project_brief:
      input.project_brief !== undefined
        ? input.project_brief
        : existing?.project_brief ?? null,
    mentor_name:
      input.mentor_name !== undefined
        ? input.mentor_name
        : existing?.mentor_name ?? null,
    mentor_notes:
      input.mentor_notes !== undefined
        ? input.mentor_notes
        : existing?.mentor_notes ?? null,
    created_at: existing?.created_at ?? now,
    updated_at: now,
  };

  const supabase = getDb();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("intern_profiles")
        .upsert(record, { onConflict: "intern_id" })
        .select()
        .single();
      if (!error && data) return data as InternProfile;
      if (error) console.warn("Supabase upsertInternProfile warning:", error.message);
    } catch (err) {
      console.warn("Supabase upsertInternProfile error:", err);
    }
  }

  const db = await readLocalDb();
  const idx = db.profiles.findIndex((p) => p.intern_id === internId);
  if (idx >= 0) db.profiles[idx] = record;
  else db.profiles.unshift(record);
  await writeLocalDb(db);
  return record;
}

export async function deleteInternProfile(rawId: string): Promise<boolean> {
  const internId = normalizeInternId(rawId);
  const supabase = getDb();
  if (supabase) {
    try {
      const { error } = await supabase
        .from("intern_profiles")
        .delete()
        .eq("intern_id", internId);
      if (!error) return true;
    } catch {
      // Fallback
    }
  }

  const db = await readLocalDb();
  db.profiles = db.profiles.filter((p) => p.intern_id !== internId);
  db.attendance = db.attendance.filter((a) => a.intern_id !== internId);
  db.tasks = db.tasks.filter((t) => t.intern_id !== internId);
  db.announcements = db.announcements.filter((n) => n.intern_id !== internId);
  await writeLocalDb(db);
  return true;
}

/* =========================================================
   ATTENDANCE & DAILY BRIEFS
   ========================================================= */

export async function listInternAttendance(
  rawId?: string
): Promise<InternAttendanceRecord[]> {
  const internId = rawId ? normalizeInternId(rawId) : null;
  const supabase = getDb();
  if (supabase) {
    try {
      let query = supabase
        .from("intern_attendance")
        .select("*")
        .order("work_date", { ascending: false })
        .limit(500);
      if (internId) query = query.eq("intern_id", internId);
      const { data, error } = await query;
      if (!error && data) return data as InternAttendanceRecord[];
    } catch {
      // Fallback
    }
  }

  const db = await readLocalDb();
  const rows = internId
    ? db.attendance.filter((a) => a.intern_id === internId)
    : db.attendance;
  return rows.sort((a, b) => b.work_date.localeCompare(a.work_date));
}

export async function getTodayAttendance(
  rawId: string
): Promise<InternAttendanceRecord | null> {
  const internId = normalizeInternId(rawId);
  const today = getIstDateString();
  const supabase = getDb();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("intern_attendance")
        .select("*")
        .eq("intern_id", internId)
        .eq("work_date", today)
        .maybeSingle();
      if (!error && data) return data as InternAttendanceRecord;
      if (!error && !data) return null;
    } catch {
      // Fallback
    }
  }

  const db = await readLocalDb();
  return (
    db.attendance.find((a) => a.intern_id === internId && a.work_date === today) ||
    null
  );
}

export async function clockInIntern(
  rawId: string
): Promise<InternAttendanceRecord> {
  const internId = normalizeInternId(rawId);
  const today = getIstDateString();
  const existing = await getTodayAttendance(internId);
  if (existing) return existing;

  const now = new Date().toISOString();
  const record: InternAttendanceRecord = {
    id: crypto.randomUUID(),
    intern_id: internId,
    work_date: today,
    clock_in_at: now,
    clock_out_at: null,
    total_minutes: null,
    daily_brief: null,
    blockers: null,
    mentor_feedback: null,
    created_at: now,
    updated_at: now,
  };

  const supabase = getDb();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("intern_attendance")
        .insert(record)
        .select()
        .single();
      if (!error && data) return data as InternAttendanceRecord;
      if (error) console.warn("Supabase clockIn warning:", error.message);
    } catch (err) {
      console.warn("Supabase clockIn error:", err);
    }
  }

  const db = await readLocalDb();
  db.attendance.unshift(record);
  await writeLocalDb(db);
  return record;
}

export async function clockOutIntern(
  rawId: string,
  brief?: string,
  blockers?: string
): Promise<InternAttendanceRecord | null> {
  const internId = normalizeInternId(rawId);
  const today = getIstDateString();
  const existing = await getTodayAttendance(internId);
  if (!existing) return null;

  const now = new Date();
  const nowIso = now.toISOString();
  const clockInMs = new Date(existing.clock_in_at).getTime();
  const totalMinutes = Math.max(1, Math.round((now.getTime() - clockInMs) / 60000));

  const patch = {
    clock_out_at: nowIso,
    total_minutes: totalMinutes,
    daily_brief:
      brief !== undefined && brief.trim().length > 0
        ? brief.trim()
        : existing.daily_brief ?? null,
    blockers:
      blockers !== undefined ? blockers.trim() || null : existing.blockers ?? null,
    updated_at: nowIso,
  };

  const supabase = getDb();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("intern_attendance")
        .update(patch)
        .eq("id", existing.id)
        .select()
        .single();
      if (!error && data) return data as InternAttendanceRecord;
    } catch {
      // Fallback
    }
  }

  const db = await readLocalDb();
  const idx = db.attendance.findIndex(
    (a) => a.intern_id === internId && a.work_date === today
  );
  if (idx >= 0) {
    db.attendance[idx] = { ...db.attendance[idx], ...patch };
    await writeLocalDb(db);
    return db.attendance[idx];
  }
  return null;
}

export async function saveDailyBrief(
  rawId: string,
  brief: string,
  blockers?: string
): Promise<InternAttendanceRecord> {
  const internId = normalizeInternId(rawId);
  const today = getIstDateString();
  let existing = await getTodayAttendance(internId);
  if (!existing) {
    existing = await clockInIntern(internId);
  }

  const patch = {
    daily_brief: brief.trim(),
    blockers: blockers?.trim() || null,
    updated_at: new Date().toISOString(),
  };

  const supabase = getDb();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("intern_attendance")
        .update(patch)
        .eq("id", existing.id)
        .select()
        .single();
      if (!error && data) return data as InternAttendanceRecord;
    } catch {
      // Fallback
    }
  }

  const db = await readLocalDb();
  const idx = db.attendance.findIndex(
    (a) => a.intern_id === internId && a.work_date === today
  );
  if (idx >= 0) {
    db.attendance[idx] = { ...db.attendance[idx], ...patch };
    await writeLocalDb(db);
    return db.attendance[idx];
  }
  return { ...existing, ...patch };
}

export async function saveMentorFeedback(
  attendanceId: string,
  feedback: string
): Promise<boolean> {
  const patch = {
    mentor_feedback: feedback.trim() || null,
    updated_at: new Date().toISOString(),
  };

  const supabase = getDb();
  if (supabase) {
    try {
      const { error } = await supabase
        .from("intern_attendance")
        .update(patch)
        .eq("id", attendanceId);
      if (!error) return true;
    } catch {
      // Fallback
    }
  }

  const db = await readLocalDb();
  const idx = db.attendance.findIndex((a) => a.id === attendanceId);
  if (idx >= 0) {
    db.attendance[idx] = { ...db.attendance[idx], ...patch };
    await writeLocalDb(db);
    return true;
  }
  return false;
}

/* =========================================================
   TASKS (Mentor adds, Intern updates status)
   ========================================================= */

export async function listInternTasks(rawId?: string): Promise<InternTask[]> {
  const internId = rawId ? normalizeInternId(rawId) : null;
  const supabase = getDb();
  if (supabase) {
    try {
      let query = supabase
        .from("intern_tasks")
        .select("*")
        .order("created_at", { ascending: false });
      if (internId) query = query.eq("intern_id", internId);
      const { data, error } = await query;
      if (!error && data) return data as InternTask[];
    } catch {
      // Fallback
    }
  }

  const db = await readLocalDb();
  const rows = internId
    ? db.tasks.filter((t) => t.intern_id === internId)
    : db.tasks;
  return rows.sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function createInternTask(input: {
  intern_id: string;
  title: string;
  details?: string | null;
  due_date?: string | null;
}): Promise<InternTask> {
  const task: InternTask = {
    id: crypto.randomUUID(),
    intern_id: normalizeInternId(input.intern_id),
    title: input.title.trim(),
    details: input.details?.trim() || null,
    status: "todo",
    due_date: input.due_date || null,
    created_at: new Date().toISOString(),
  };

  const supabase = getDb();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("intern_tasks")
        .insert(task)
        .select()
        .single();
      if (!error && data) return data as InternTask;
    } catch {
      // Fallback
    }
  }

  const db = await readLocalDb();
  db.tasks.unshift(task);
  await writeLocalDb(db);
  return task;
}

export async function updateInternTaskStatus(
  taskId: string,
  internId: string,
  status: TaskStatus
): Promise<boolean> {
  const normId = normalizeInternId(internId);
  const supabase = getDb();
  if (supabase) {
    try {
      const { error } = await supabase
        .from("intern_tasks")
        .update({ status })
        .eq("id", taskId)
        .eq("intern_id", normId);
      if (!error) return true;
    } catch {
      // Fallback
    }
  }

  const db = await readLocalDb();
  const idx = db.tasks.findIndex((t) => t.id === taskId && t.intern_id === normId);
  if (idx >= 0) {
    db.tasks[idx].status = status;
    await writeLocalDb(db);
    return true;
  }
  return false;
}

export async function deleteInternTask(taskId: string): Promise<boolean> {
  const supabase = getDb();
  if (supabase) {
    try {
      const { error } = await supabase
        .from("intern_tasks")
        .delete()
        .eq("id", taskId);
      if (!error) return true;
    } catch {
      // Fallback
    }
  }

  const db = await readLocalDb();
  db.tasks = db.tasks.filter((t) => t.id !== taskId);
  await writeLocalDb(db);
  return true;
}

/* =========================================================
   MENTOR ANNOUNCEMENTS & RESOURCES
   ========================================================= */

export async function listInternAnnouncements(
  rawId?: string
): Promise<InternAnnouncement[]> {
  const internId = rawId ? normalizeInternId(rawId) : null;
  const supabase = getDb();
  if (supabase) {
    try {
      let query = supabase
        .from("intern_announcements")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100);
      if (internId) {
        query = query.or(`intern_id.is.null,intern_id.eq.${internId}`);
      }
      const { data, error } = await query;
      if (!error && data) return data as InternAnnouncement[];
    } catch {
      // Fallback
    }
  }

  const db = await readLocalDb();
  const rows = internId
    ? db.announcements.filter((n) => !n.intern_id || n.intern_id === internId)
    : db.announcements;
  return rows.sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function createInternAnnouncement(input: {
  intern_id?: string | null;
  title: string;
  body: string;
  link_url?: string | null;
}): Promise<InternAnnouncement> {
  const announcement: InternAnnouncement = {
    id: crypto.randomUUID(),
    intern_id: input.intern_id ? normalizeInternId(input.intern_id) : null,
    title: input.title.trim(),
    body: input.body.trim(),
    link_url: input.link_url?.trim() || null,
    created_at: new Date().toISOString(),
  };

  const supabase = getDb();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("intern_announcements")
        .insert(announcement)
        .select()
        .single();
      if (!error && data) return data as InternAnnouncement;
    } catch {
      // Fallback
    }
  }

  const db = await readLocalDb();
  db.announcements.unshift(announcement);
  await writeLocalDb(db);
  return announcement;
}

export async function deleteInternAnnouncement(id: string): Promise<boolean> {
  const supabase = getDb();
  if (supabase) {
    try {
      const { error } = await supabase
        .from("intern_announcements")
        .delete()
        .eq("id", id);
      if (!error) return true;
    } catch {
      // Fallback
    }
  }

  const db = await readLocalDb();
  db.announcements = db.announcements.filter((n) => n.id !== id);
  await writeLocalDb(db);
  return true;
}
