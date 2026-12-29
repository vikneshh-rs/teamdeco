"use server";

import { revalidatePath } from "next/cache";
import { verifyAdminSession } from "@/lib/auth";
import {
  createInternAnnouncement,
  createInternTask,
  deleteInternAnnouncement,
  deleteInternProfile,
  deleteInternTask,
  saveMentorFeedback,
  upsertInternProfile,
  type InternStatus,
} from "@/lib/intern-store";

async function requireMentor() {
  const ok = await verifyAdminSession();
  if (!ok) {
    throw new Error("Unauthorized");
  }
}

export async function mentorEnrollInternAction(input: {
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
}) {
  await requireMentor();
  if (!input.intern_id.trim() || !input.name.trim()) {
    return { ok: false, error: "Intern ID and Name are required." };
  }
  const saved = await upsertInternProfile(input);
  revalidatePath("/cxo/dashboard");
  revalidatePath("/intern/dashboard");
  return { ok: true, intern: saved };
}

export async function mentorDeleteInternAction(internId: string) {
  await requireMentor();
  await deleteInternProfile(internId);
  revalidatePath("/cxo/dashboard");
  revalidatePath("/intern/dashboard");
  return { ok: true };
}

export async function mentorAddTaskAction(input: {
  intern_id: string;
  title: string;
  details?: string;
  due_date?: string;
}) {
  await requireMentor();
  if (!input.intern_id.trim() || !input.title.trim()) {
    return { ok: false, error: "Intern and task title are required." };
  }
  const task = await createInternTask(input);
  revalidatePath("/cxo/dashboard");
  revalidatePath("/intern/dashboard");
  return { ok: true, task };
}

export async function mentorDeleteTaskAction(taskId: string) {
  await requireMentor();
  await deleteInternTask(taskId);
  revalidatePath("/cxo/dashboard");
  revalidatePath("/intern/dashboard");
  return { ok: true };
}

export async function mentorAddAnnouncementAction(input: {
  intern_id?: string | null;
  title: string;
  body: string;
  link_url?: string;
}) {
  await requireMentor();
  if (!input.title.trim() || !input.body.trim()) {
    return { ok: false, error: "Title and message are required." };
  }
  const note = await createInternAnnouncement({
    intern_id: input.intern_id || null,
    title: input.title,
    body: input.body,
    link_url: input.link_url || null,
  });
  revalidatePath("/cxo/dashboard");
  revalidatePath("/intern/dashboard");
  return { ok: true, announcement: note };
}

export async function mentorDeleteAnnouncementAction(id: string) {
  await requireMentor();
  await deleteInternAnnouncement(id);
  revalidatePath("/cxo/dashboard");
  revalidatePath("/intern/dashboard");
  return { ok: true };
}

export async function mentorSaveFeedbackAction(
  attendanceId: string,
  feedback: string
) {
  await requireMentor();
  await saveMentorFeedback(attendanceId, feedback);
  revalidatePath("/cxo/dashboard");
  revalidatePath("/intern/dashboard");
  return { ok: true };
}
