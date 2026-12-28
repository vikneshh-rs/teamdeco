import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { AlertCircle, ArrowUpRight, ShieldCheck, Smartphone } from "lucide-react";
import { getPending2FAUser, verifyAdminSession } from "@/lib/auth";
import { isTotpConfigured } from "@/lib/totp";
import { cancel2FAAction, verifyTotpAction } from "../actions";

export const metadata: Metadata = {
  title: "Verify 2FA · Design and Code",
  robots: { index: false, follow: false },
};

export default async function PortalVerifyPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (await verifyAdminSession()) {
    redirect("/portal/dashboard");
  }

  if (!isTotpConfigured()) {
    redirect("/portal");
  }

  const pendingUser = await getPending2FAUser();
  if (!pendingUser) {
    redirect(
      "/portal?error=" +
        encodeURIComponent("Please sign in with your password first.")
    );
  }

  const { error } = await searchParams;

  return (
    <main className="mp-login-bg">
      <div className="mp-login-glow" aria-hidden="true" />

      <div className="mp-login-card">
        <div className="mp-brand">
          <Image
            src="/deco-wordmark-dark.png"
            alt="DeCo"
            width={92}
            height={30}
            priority
            className="mp-logo-white"
          />
        </div>

        <div className="mp-lock-icon">
          <Smartphone size={22} />
        </div>

        <span className="mp-eyebrow">STEP 2 OF 2 · GOOGLE AUTHENTICATOR</span>
        <h1>
          Enter <span>6-digit</span> code
        </h1>
        <p className="mp-sub">
          Open the <strong>Google Authenticator</strong> app on your phone and
          enter the current code for <strong>Design and Code</strong>.
        </p>

        {error && (
          <div className="mp-notice-err" role="alert">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form action={verifyTotpAction} className="mp-login-form">
          <div className="mp-field">
            <label htmlFor="mp-totp">Verification Code</label>
            <input
              id="mp-totp"
              name="code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              placeholder="000000"
              required
              autoFocus
              style={{
                textAlign: "center",
                fontSize: "26px",
                fontWeight: 800,
                letterSpacing: "0.34em",
                fontFamily: "Manrope, monospace",
                height: "60px",
              }}
            />
          </div>

          <button type="submit" className="mp-submit-btn">
            <span>Verify &amp; open dashboard</span>
            <ArrowUpRight size={16} />
          </button>
        </form>

        <div className="mp-login-foot">
          <ShieldCheck size={13} />
          <span>RFC 6238 TOTP · Single-use code · 5-min window</span>
        </div>

        <form action={cancel2FAAction}>
          <button
            type="submit"
            className="mp-back-link"
            style={{ background: "transparent", border: 0, padding: 0, cursor: "pointer", font: "inherit" }}
          >
            ← Use a different account
          </button>
        </form>
      </div>
    </main>
  );
}
