import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getInternSession } from "@/lib/intern-auth";
import { InternLoginForm } from "@/components/InternLoginForm";

export const metadata: Metadata = {
  title: "Intern Portal",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function InternLoginPage() {
  const session = await getInternSession();
  if (session) {
    redirect("/intern/dashboard");
  }

  return (
    <main className="mp-login-bg">
      <div className="mp-login-glow" aria-hidden="true" />
      <InternLoginForm />
    </main>
  );
}
