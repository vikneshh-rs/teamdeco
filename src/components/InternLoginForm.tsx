"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowUpRight, Eye, EyeOff } from "lucide-react";
import { loginInternAction } from "@/app/intern/actions";

type Phase = "idle" | "verifying" | "welcome" | "exiting";

export function InternLoginForm() {
  const router = useRouter();
  const [internId, setInternId] = useState("");
  const [name, setName] = useState("");
  const [showName, setShowName] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [welcomeName, setWelcomeName] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const navTimerRef = useRef<number | null>(null);
  const fadeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    router.prefetch("/intern/dashboard");
    return () => {
      if (navTimerRef.current) window.clearTimeout(navTimerRef.current);
      if (fadeTimerRef.current) window.clearTimeout(fadeTimerRef.current);
    };
  }, [router]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (phase !== "idle") return;

    setError(null);
    setPhase("verifying");
    const started = Date.now();

    try {
      const result = await loginInternAction({ internId, name });
      const waitMs = Math.max(0, 650 - (Date.now() - started));
      if (waitMs > 0) await new Promise((r) => setTimeout(r, waitMs));

      if (!result.ok) {
        setPhase("idle");
        setError(result.error || "Unable to sign in.");
        return;
      }

      const firstName = (result.internName || name).trim().split(/\s+/)[0] || "Intern";
      setWelcomeName(firstName);
      router.prefetch("/intern/dashboard");
      setPhase("welcome");

      fadeTimerRef.current = window.setTimeout(() => {
        setPhase("exiting");
      }, 1500);
      navTimerRef.current = window.setTimeout(() => {
        router.replace("/intern/dashboard");
      }, 1900);
    } catch {
      setPhase("idle");
      setError("Connection error. Please try again.");
    }
  };

  const isVerifying = phase === "verifying";
  const showSplash = phase === "welcome" || phase === "exiting";

  return (
    <>
      <div
        className={`mp-login-card cxo-card ${showSplash ? "is-hidden" : ""}`}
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

        <span className="mp-eyebrow">DECO × AIC-PECF · INTERN PORTAL</span>
        <h1 className="cxo-title" style={{ marginBottom: "10px" }}>
          Sign in to <span>workspace</span>
        </h1>
        <p className="mp-sub">
          Use your assigned <strong>Intern ID</strong> and your{" "}
          <strong>first name in lowercase</strong> as password to log attendance
          and daily briefs.
        </p>

        {error && (
          <div className="mp-notice-err" role="alert">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mp-login-form cxo-form">
          <div className="mp-field">
            <label htmlFor="intern-id">Intern ID</label>
            <input
              id="intern-id"
              name="internId"
              type="text"
              placeholder="e.g. INT-A1B2C3"
              autoComplete="username"
              value={internId}
              onChange={(e) => {
                setInternId(e.target.value.toUpperCase());
                if (error) setError(null);
              }}
              required
              disabled={isVerifying}
              style={{ letterSpacing: "0.06em", fontWeight: 700 }}
            />
          </div>

          <div className="mp-field">
            <label htmlFor="intern-name-pass">Password (First Name, lowercase)</label>
            <div style={{ position: "relative" }}>
              <input
                id="intern-name-pass"
                name="name"
                type={showName ? "text" : "password"}
                placeholder="first name in small letters"
                autoComplete="current-password"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError(null);
                }}
                required
                disabled={isVerifying}
                style={{ paddingRight: "44px" }}
              />
              <button
                type="button"
                aria-label={showName ? "Hide name" : "Show name"}
                onClick={() => setShowName((s) => !s)}
                style={{
                  position: "absolute",
                  right: "10px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "transparent",
                  border: 0,
                  color: "rgba(248, 240, 244, 0.56)",
                  cursor: "pointer",
                  padding: "6px",
                }}
              >
                {showName ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className={`mp-submit-btn cxo-submit-btn ${isVerifying ? "is-loading" : ""}`}
            disabled={isVerifying || !internId.trim() || !name.trim()}
          >
            {isVerifying ? (
              <>
                <span className="cxo-btn-spinner" aria-hidden="true" />
                <span>Signing in…</span>
              </>
            ) : (
              <>
                <span>Enter portal</span>
                <ArrowUpRight size={16} />
              </>
            )}
          </button>
        </form>

        {isVerifying && (
          <div className="cxo-verify-overlay" role="status" aria-live="polite">
            <div className="cxo-orb-loader" aria-hidden="true">
              <span className="cxo-orb-ring" />
              <span className="cxo-orb-ring cxo-orb-ring-2" />
              <span className="cxo-orb-core" />
            </div>
            <p className="cxo-verify-label">Checking intern credentials…</p>
          </div>
        )}
      </div>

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
              Welcome, <span>{welcomeName}.</span>
            </h2>
            <p className="cxo-splash-sub">Opening your Intern Workspace</p>
            <div className="cxo-splash-track" aria-hidden="true">
              <span className="cxo-splash-bar" />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
