"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowUpRight, ShieldCheck } from "lucide-react";
import { loginCxoAction } from "@/app/cxo/actions";

type Phase = "idle" | "verifying" | "welcome" | "exiting";

export function CxoLoginForm({
  configured,
  initialError,
}: {
  configured: boolean;
  initialError?: string;
}) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(initialError || null);
  const [phase, setPhase] = useState<Phase>("idle");
  const inputRef = useRef<HTMLInputElement | null>(null);
  const navTimerRef = useRef<number | null>(null);
  const fadeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    router.prefetch("/cxo/dashboard");
    return () => {
      if (navTimerRef.current) window.clearTimeout(navTimerRef.current);
      if (fadeTimerRef.current) window.clearTimeout(fadeTimerRef.current);
    };
  }, [router]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!configured || phase !== "idle") return;

    const cleaned = code.replace(/\D/g, "");
    if (cleaned.length !== 6) {
      setError("Please enter a valid 6-digit code.");
      return;
    }

    setError(null);
    setPhase("verifying");

    const startedAt = Date.now();
    try {
      const result = await loginCxoAction(cleaned);
      const elapsed = Date.now() - startedAt;
      // Ensure the loading ring renders smoothly for at least 750ms
      const waitMs = Math.max(0, 750 - elapsed);
      if (waitMs > 0) {
        await new Promise((r) => setTimeout(r, waitMs));
      }

      if (!result.ok) {
        setPhase("idle");
        setError(result.error || "Invalid or expired code.");
        setCode("");
        window.setTimeout(() => inputRef.current?.focus(), 40);
        return;
      }

      // Transition into the Welcome Splash Screen
      router.prefetch("/cxo/dashboard");
      setPhase("welcome");

      fadeTimerRef.current = window.setTimeout(() => {
        setPhase("exiting");
      }, 1750);

      navTimerRef.current = window.setTimeout(() => {
        router.replace("/cxo/dashboard");
      }, 2150);
    } catch {
      setPhase("idle");
      setError("Something went wrong. Please try again.");
    }
  };

  const isVerifying = phase === "verifying";
  const showSplash = phase === "welcome" || phase === "exiting";

  return (
    <>
      <div
        className={`mp-login-card cxo-card ${isVerifying ? "is-verifying" : ""} ${
          showSplash ? "is-hidden" : ""
        }`}
      >
        <div className="mp-brand cxo-brand">
          <Image
            src="/deco-wordmark-dark.png"
            alt="DeCo"
            width={92}
            height={30}
            priority
            className="mp-logo-white"
          />
        </div>

        <h1 className="cxo-title">
          Enter <span>6-digit</span> code
        </h1>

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

        <form onSubmit={handleSubmit} className="mp-login-form cxo-form">
          <div className="mp-field">
            <label htmlFor="cxo-totp">Authenticator Code</label>
            <input
              ref={inputRef}
              id="cxo-totp"
              name="code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              placeholder="000000"
              value={code}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, "").slice(0, 6);
                setCode(digits);
                if (error) setError(null);
              }}
              required
              autoFocus
              disabled={!configured || isVerifying}
              className="cxo-code-input"
            />
          </div>

          <button
            type="submit"
            className={`mp-submit-btn cxo-submit-btn ${isVerifying ? "is-loading" : ""}`}
            disabled={!configured || isVerifying || code.length !== 6}
          >
            {isVerifying ? (
              <>
                <span className="cxo-btn-spinner" aria-hidden="true" />
                <span>Verifying…</span>
              </>
            ) : (
              <>
                <span>Open dashboard</span>
                <ArrowUpRight size={16} />
              </>
            )}
          </button>
        </form>

        {/* Verifying Glass Loading Overlay */}
        {isVerifying && (
          <div className="cxo-verify-overlay" role="status" aria-live="polite">
            <div className="cxo-orb-loader" aria-hidden="true">
              <span className="cxo-orb-ring" />
              <span className="cxo-orb-ring cxo-orb-ring-2" />
              <span className="cxo-orb-core" />
            </div>
            <p className="cxo-verify-label">Verifying access…</p>
          </div>
        )}
      </div>

      {/* Full-Screen Welcome Splash Screen */}
      {showSplash && (
        <div
          className={`cxo-splash ${phase === "exiting" ? "is-exiting" : ""}`}
          role="status"
          aria-live="polite"
        >
          <div className="cxo-splash-halo" aria-hidden="true" />
          <div className="cxo-splash-halo cxo-splash-halo-2" aria-hidden="true" />

          <div className="cxo-splash-content">
            <div className="cxo-splash-logo">
              <Image
                src="/deco-wordmark-dark.png"
                alt="DeCo"
                width={116}
                height={38}
                priority
                className="mp-logo-white"
              />
            </div>

            <h2 className="cxo-splash-title">
              Welcome <span>back.</span>
            </h2>
            <p className="cxo-splash-sub">Preparing your CXO Console</p>

            <div className="cxo-splash-track" aria-hidden="true">
              <span className="cxo-splash-bar" />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
