import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { AlertCircle, ArrowUpRight, LockKeyhole, ShieldCheck } from "lucide-react";
import { isAuthConfigured, verifyAdminSession } from "@/lib/auth";
import { isTotpConfigured } from "@/lib/totp";
import { loginPortalAction } from "./actions";

export const metadata: Metadata = {
  title: "Management Portal · Design and Code",
  robots: { index: false, follow: false },
};

export default async function PortalLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const isAuthenticated = await verifyAdminSession();
  if (isAuthenticated) {
    redirect("/portal/dashboard");
  }

  const configured = isAuthConfigured();
  const totpActive = isTotpConfigured();
  const { error } = await searchParams;

  return (
    <main className="mp-login-bg">
      <div className="mp-login-glow" aria-hidden="true" />

      <div className="mp-login-card">
        <Link href="/" className="mp-brand" aria-label="Design and Code Home">
          <Image
            src="/deco-wordmark-dark.png"
            alt="DeCo"
            width={92}
            height={30}
            priority
            className="mp-logo-white"
          />
        </Link>

        <div className="mp-lock-icon">
          <LockKeyhole size={22} />
        </div>

        <span className="mp-eyebrow">PROTECTED MANAGEMENT PORTAL</span>
        <h1>
          Analytics &amp; <span>Operations</span>
        </h1>
        <p className="mp-sub">
          Sign in to view website visitors, section engagement time, inquiries,
          and internship applications.
        </p>

        {!configured && (
          <div className="mp-notice-warn">
            <ShieldCheck size={16} />
            <div>
              <strong>Auth configuration required</strong>
              <span>
                Add <code>ADMIN_USER_ID</code>, <code>ADMIN_PASSWORD</code>, and
                a 32+ char <code>SESSION_SECRET</code> (or configure Supabase
                Auth) in your environment variables to enable sign-in.
              </span>
            </div>
          </div>
        )}

        {error && (
          <div className="mp-notice-err" role="alert">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form action={loginPortalAction} className="mp-login-form">
          <div className="mp-field">
            <label htmlFor="mp-user">Admin ID or Email</label>
            <input
              id="mp-user"
              name="userId"
              type="text"
              autoComplete="username"
              placeholder="Enter admin ID or email"
              required
              disabled={!configured}
            />
          </div>

          <div className="mp-field">
            <label htmlFor="mp-pass">Password</label>
            <input
              id="mp-pass"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter password"
              required
              disabled={!configured}
            />
          </div>

          <button
            type="submit"
            className="mp-submit-btn"
            disabled={!configured}
          >
            <span>Sign in securely</span>
            <ArrowUpRight size={16} />
          </button>
        </form>

        <div className="mp-login-foot">
          <ShieldCheck size={13} />
          <span>
            {totpActive
              ? "Protected by Google Authenticator 2FA · Rate-limited"
              : "HTTP-only signed session · Rate-limited sign-in"}
          </span>
        </div>

        <Link href="/" className="mp-back-link">
          ← Back to Design and Code
        </Link>
      </div>
    </main>
  );
}
