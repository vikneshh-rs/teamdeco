"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  checkLoginRateLimit,
  clearAdminSession,
  clearFailedLogins,
  clearPending2FACookie,
  getPending2FAUser,
  isAuthConfigured,
  recordFailedLogin,
  setAdminSession,
  setPending2FACookie,
  verifyEnvAdminCredentials,
} from "@/lib/auth";
import { isTotpConfigured, verifyTotpCode } from "@/lib/totp";
import { createClient } from "@/lib/supabase/server";

async function getClientIp(): Promise<string> {
  const hdrs = await headers();
  return (
    hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    hdrs.get("x-real-ip") ||
    "unknown"
  );
}

export async function loginPortalAction(formData: FormData) {
  if (!isAuthConfigured()) {
    redirect(
      "/portal?error=" +
        encodeURIComponent(
          "Portal authentication is not configured. Set ADMIN_USER_ID, ADMIN_PASSWORD, and SESSION_SECRET (or Supabase Auth) in your environment variables."
        )
    );
  }

  const ip = await getClientIp();
  const rate = checkLoginRateLimit(ip);
  if (!rate.allowed) {
    redirect(
      "/portal?error=" +
        encodeURIComponent(
          `Too many failed sign-in attempts. Please wait ${rate.retryMin} minute(s) and try again.`
        )
    );
  }

  const userId = String(formData.get("userId") || "").trim();
  const password = String(formData.get("password") || "");

  if (!userId || !password) {
    redirect(
      "/portal?error=" +
        encodeURIComponent("Please enter both your email/ID and password.")
    );
  }

  let authenticatedUser: string | null = null;

  // 1. Check env-configured admin credentials (constant-time compare, requires SESSION_SECRET >= 32 chars)
  if (verifyEnvAdminCredentials(userId, password)) {
    authenticatedUser = userId;
  } else {
    // 2. Check Supabase Auth (email + password)
    try {
      const supabase = await createClient();
      if (supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: userId,
          password,
        });
        if (!error && data.user) {
          authenticatedUser = data.user.email || data.user.id;
        }
      }
    } catch {
      // Fall through
    }
  }

  if (!authenticatedUser) {
    recordFailedLogin(ip);
    redirect(
      "/portal?error=" + encodeURIComponent("Invalid credentials. Please try again.")
    );
  }

  clearFailedLogins(ip);

  // If Google Authenticator 2FA is configured, require 6-digit TOTP verification before issuing session
  if (isTotpConfigured()) {
    await setPending2FACookie(authenticatedUser);
    redirect("/portal/verify");
  }

  await setAdminSession(authenticatedUser);
  redirect("/portal/dashboard");
}

export async function verifyTotpAction(formData: FormData) {
  const ip = await getClientIp();
  const rate = checkLoginRateLimit(`2fa:${ip}`);
  if (!rate.allowed) {
    redirect(
      "/portal/verify?error=" +
        encodeURIComponent(
          `Too many invalid codes. Please wait ${rate.retryMin} minute(s) and try again.`
        )
    );
  }

  const pendingUser = await getPending2FAUser();
  if (!pendingUser) {
    redirect(
      "/portal?error=" +
        encodeURIComponent("Verification session expired. Please sign in again.")
    );
  }

  const code = String(formData.get("code") || "").replace(/\s+/g, "");
  if (!/^\d{6}$/.test(code)) {
    redirect(
      "/portal/verify?error=" +
        encodeURIComponent("Please enter the 6-digit code from Google Authenticator.")
    );
  }

  if (!verifyTotpCode(code)) {
    recordFailedLogin(`2fa:${ip}`);
    redirect(
      "/portal/verify?error=" +
        encodeURIComponent("Invalid or expired code. Please check Google Authenticator and try again.")
    );
  }

  clearFailedLogins(`2fa:${ip}`);
  await clearPending2FACookie();
  await setAdminSession(pendingUser);
  redirect("/portal/dashboard");
}

export async function cancel2FAAction() {
  await clearPending2FACookie();
  redirect("/portal");
}

export async function logoutPortalAction() {
  await clearAdminSession();
  redirect("/portal");
}
