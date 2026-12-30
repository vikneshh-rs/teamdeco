"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  checkInternLoginRateLimit,
  clearInternFailedLogins,
  clearInternSession,
  constantTimeFirstNameMatch,
  getInternSession,
  isInternAuthReady,
  normalizeInternId,
  recordInternFailedLogin,
  setInternSession,
} from "@/lib/intern-auth";
import {
  clockInIntern,
  clockOutIntern,
  getInternProfile,
  saveDailyBrief,
  updateInternTaskStatus,
  type TaskStatus,
} from "@/lib/intern-store";

async function getClientIp(): Promise<string> {
  const hdrs = await headers();
  return (
    hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    hdrs.get("x-real-ip") ||
    "unknown"
  );
}

export async function loginInternAction(input: {
  internId: string;
  name: string;
}): Promise<{ ok: boolean; error?: string; internName?: string }> {
  if (!isInternAuthReady()) {
    return {
      ok: false,
      error: "Portal session secret is not configured. Please contact your mentor.",
    };
  }

  const ip = await getClientIp();
  const rate = checkInternLoginRateLimit(`intern:${ip}`);
  if (!rate.allowed) {
    return {
      ok: false,
      error: `Too many failed attempts. Please wait ${rate.retryMin} minute(s) and try again.`,
    };
  }

  const internId = normalizeInternId(input.internId || "");
  const name = String(input.name || "").trim();

  if (!internId || !name) {
    return {
      ok: false,
      error: "Please enter your Intern ID and password (first name in lowercase).",
    };
  }

  const profile = await getInternProfile(internId);
  if (!profile || !constantTimeFirstNameMatch(name, profile.name)) {
    recordInternFailedLogin(`intern:${ip}`);
    return {
      ok: false,
      error:
        "Invalid Intern ID or password. Use your first name in all lowercase letters.",
    };
  }

  clearInternFailedLogins(`intern:${ip}`);
  await setInternSession(profile.intern_id, profile.name);
  return { ok: true, internName: profile.name };
}

export async function logoutInternAction() {
  await clearInternSession();
  redirect("/intern");
}

export async function internClockInAction(): Promise<{
  ok: boolean;
  error?: string;
}> {
  const session = await getInternSession();
  if (!session) return { ok: false, error: "Session expired. Please sign in again." };

  await clockInIntern(session.internId);
  revalidatePath("/intern/dashboard");
  return { ok: true };
}

export async function internClockOutAction(input: {
  brief?: string;
  blockers?: string;
}): Promise<{ ok: boolean; error?: string }> {
  const session = await getInternSession();
  if (!session) return { ok: false, error: "Session expired. Please sign in again." };

  const updated = await clockOutIntern(
    session.internId,
    input.brief,
    input.blockers
  );
  if (!updated) {
    return { ok: false, error: "Please clock in first before clocking out." };
  }

  revalidatePath("/intern/dashboard");
  return { ok: true };
}

export async function internSaveBriefAction(input: {
  brief: string;
  blockers?: string;
}): Promise<{ ok: boolean; error?: string }> {
  const session = await getInternSession();
  if (!session) return { ok: false, error: "Session expired. Please sign in again." };

  const brief = String(input.brief || "").trim();
  if (brief.length < 5) {
    return {
      ok: false,
      error: "Please write a brief summary of what you worked on today.",
    };
  }

  await saveDailyBrief(session.internId, brief.slice(0, 3000), input.blockers?.slice(0, 1000));
  revalidatePath("/intern/dashboard");
  return { ok: true };
}

export async function internUpdateTaskStatusAction(input: {
  taskId: string;
  status: TaskStatus;
}): Promise<{ ok: boolean; error?: string }> {
  const session = await getInternSession();
  if (!session) return { ok: false, error: "Session expired. Please sign in again." };

  if (!["todo", "in_progress", "done"].includes(input.status)) {
    return { ok: false, error: "Invalid task status." };
  }

  await updateInternTaskStatus(input.taskId, session.internId, input.status);
  revalidatePath("/intern/dashboard");
  return { ok: true };
}
