import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getInternSession } from "@/lib/intern-auth";
import {
  getInternProfile,
  getIstDateString,
  getTodayAttendance,
  listInternAnnouncements,
  listInternAttendance,
  listInternTasks,
} from "@/lib/intern-store";
import { InternDashboardClient } from "@/components/InternDashboardClient";

export const metadata: Metadata = {
  title: "Intern Workspace",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function InternDashboardPage() {
  const session = await getInternSession();
  if (!session) {
    redirect("/intern");
  }

  const profile = await getInternProfile(session.internId);
  if (!profile) {
    redirect("/intern");
  }

  const [today, history, tasks, announcements] = await Promise.all([
    getTodayAttendance(profile.intern_id),
    listInternAttendance(profile.intern_id),
    listInternTasks(profile.intern_id),
    listInternAnnouncements(profile.intern_id),
  ]);

  return (
    <main className="mp-dash-bg">
      <InternDashboardClient
        profile={profile}
        initialToday={today}
        initialHistory={history}
        initialTasks={tasks}
        announcements={announcements}
        todayDate={getIstDateString()}
      />
    </main>
  );
}
