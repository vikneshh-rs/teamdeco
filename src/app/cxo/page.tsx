import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isCxoAuthConfigured, verifyAdminSession } from "@/lib/auth";
import { CxoLoginForm } from "@/components/CxoLoginForm";

export const metadata: Metadata = {
  title: "CXO Console",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function CxoLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (await verifyAdminSession()) {
    redirect("/cxo/dashboard");
  }

  const configured = isCxoAuthConfigured();
  const { error } = await searchParams;

  return (
    <main className="mp-login-bg">
      <div className="mp-login-glow" aria-hidden="true" />
      <CxoLoginForm configured={configured} initialError={error} />
    </main>
  );
}
