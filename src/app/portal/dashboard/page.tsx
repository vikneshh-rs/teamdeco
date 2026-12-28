import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { verifyAdminSession } from "@/lib/auth";
import { getAnalyticsSummary } from "@/lib/analytics-store";
import { listInternshipApplications } from "@/lib/internship-store";
import { listInquiries } from "@/lib/inquiries-store";
import { PortalDashboardClient } from "@/components/PortalDashboardClient";

export const metadata: Metadata = {
  title: "Dashboard · Design and Code",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function PortalDashboardPage() {
  const isAuthenticated = await verifyAdminSession();
  if (!isAuthenticated) {
    redirect("/portal");
  }

  const [initialAnalytics, internships, inquiries] = await Promise.all([
    getAnalyticsSummary(14),
    listInternshipApplications(),
    listInquiries(),
  ]);

  return (
    <main className="mp-dash-bg">
      <PortalDashboardClient
        initialAnalytics={initialAnalytics}
        internships={internships}
        inquiries={inquiries}
      />
    </main>
  );
}
