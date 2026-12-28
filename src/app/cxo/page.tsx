import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { AlertCircle, ArrowUpRight, ShieldCheck, Smartphone } from "lucide-react";
import { isCxoAuthConfigured, verifyAdminSession } from "@/lib/auth";
import { loginCxoAction } from "./actions";

export const metadata: Metadata = {
  title: "CXO Console · Design and Code",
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
          <Smartphone size={22} />
        </div>

        <span className="mp-eyebrow">CXO ACCESS · GOOGLE AUTHENTICATOR</span>
        <h1>
          Enter <span>6-digit</span> code
        </h1>
        <p className="mp-sub">
          Open <strong>Google Authenticator</strong> on your phone and enter the
          current code for <strong>Design and Code</strong> to sign in.
        </p>

        {!configured && (
          <div className="mp-notice-warn">
            <ShieldCheck size={16} />
            <div>
              <strong>Authenticator setup required</strong>
              <span>
                Add <code>ADMIN_TOTP_SECRET</code> and a 32+ char{" "}
                <code>SESSION_SECRET</code> in your environment variables to
                enable sign-in.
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

        <form action={loginCxoAction} className="mp-login-form">
          <div className="mp-field">
            <label htmlFor="cxo-totp">Authenticator Code</label>
            <input
              id="cxo-totp"
              name="code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              placeholder="000000"
              required
              autoFocus
              disabled={!configured}
              style={{
                textAlign: "center",
                fontSize: "28px",
                fontWeight: 800,
                letterSpacing: "0.34em",
                fontFamily: "Manrope, monospace",
                height: "64px",
              }}
            />
          </div>

          <button
            type="submit"
            className="mp-submit-btn"
            disabled={!configured}
          >
            <span>Open dashboard</span>
            <ArrowUpRight size={16} />
          </button>
        </form>

        <div className="mp-login-foot">
          <ShieldCheck size={13} />
          <span>RFC 6238 TOTP · Single-use code · Rate-limited</span>
        </div>

        <Link href="/" className="mp-back-link">
          ← Back to Design and Code
        </Link>
      </div>
    </main>
  );
}
