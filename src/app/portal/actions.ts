"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  checkLoginRateLimit,
  clearAdminSession,
  clearFailedLogins,
  isAuthConfigured,
  recordFailedLogin,
  setAdminSession,
  verifyEnvAdminCredentials,
} from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export async function loginPortalAction(formData: FormData) {
  if (!isAuthConfigured()) {
    redirect(
      "/portal?error=" +
        encodeURIComponent(
          "Portal authentication is not configured. Set ADMIN_USER_ID, ADMIN_PASSWORD, and SESSION_SECRET (or Supabase Auth) in your environment variables."
        )
    );
  }

  const hdrs = await headers();
  const ip =
    hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    hdrs.get("x-real-ip") ||
    "unknown";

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

  // 1. Check env-configured admin credentials (constant-time compare, requires SESSION_SECRET >= 32 chars)
  if (verifyEnvAdminCredentials(userId, password)) {
    clearFailedLogins(ip);
    await setAdminSession(userId);
    redirect("/portal/dashboard");
  }

  // 2. Check Supabase Auth (email + password)
  try {
    const supabase = await createClient();
    if (supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: userId,
        password,
      });
      if (!error && data.user) {
        clearFailedLogins(ip);
        await setAdminSession(data.user.email || data.user.id);
        redirect("/portal/dashboard");
      }
    }
  } catch {
    // Fall through to generic invalid credentials error
  }

  recordFailedLogin(ip);
  redirect(
    "/portal?error=" + encodeURIComponent("Invalid credentials. Please try again.")
  );
}

export async function logoutPortalAction() {
  await clearAdminSession();
  redirect("/portal");
}
