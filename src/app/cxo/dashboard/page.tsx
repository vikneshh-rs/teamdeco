import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { verifyAdminSession } from "@/lib/auth";
import { getAnalyticsSummary } from "@/lib/analytics-store";
import { listInternshipApplications } from "@/lib/internship-store";
import { listInquiries } from "@/lib/inquiries-store";
import {
  listInternAnnouncements,
  listInternAttendance,
  listInternProfiles,
  listInternTasks,
} from "@/lib/intern-store";
import { PortalDashboardClient } from "@/components/PortalDashboardClient";

export const metadata: Metadata = {
  title: "CXO Dashboard",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function CxoDashboardPage() {
  const isAuthenticated = await verifyAdminSession();
  if (!isAuthenticated) {
    redirect("/cxo");
  }

  const [
    initialAnalytics,
    internships,
    inquiries,
    internProfiles,
    internAttendance,
    internTasks,
    internAnnouncements,
  ] = await Promise.all([
    getAnalyticsSummary(14),
    listInternshipApplications(),
    listInquiries(),
    listInternProfiles(),
    listInternAttendance(),
    listInternTasks(),
    listInternAnnouncements(),
  ]);

  return (
    <main className="mp-dash-bg">
      <PortalDashboardClient
        initialAnalytics={initialAnalytics}
        internships={internships}
        inquiries={inquiries}
        internProfiles={internProfiles}
        internAttendance={internAttendance}
        internTasks={internTasks}
        internAnnouncements={internAnnouncements}
      />
    </main>
  );
}
