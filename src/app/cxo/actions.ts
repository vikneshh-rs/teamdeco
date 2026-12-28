"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  checkGlobalRateLimit,
  checkLoginRateLimit,
  clearAdminSession,
  clearFailedLogins,
  isCxoAuthConfigured,
  recordFailedLogin,
  recordGlobalFailure,
  setAdminSession,
} from "@/lib/auth";
import { verifyTotpCode } from "@/lib/totp";

async function getClientIp(): Promise<string> {
  const hdrs = await headers();
  return (
    hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    hdrs.get("x-real-ip") ||
    "unknown"
  );
}

export async function loginCxoAction(formData: FormData) {
  if (!isCxoAuthConfigured()) {
    redirect(
      "/cxo?error=" +
        encodeURIComponent(
          "Authenticator login is not configured yet. Set ADMIN_TOTP_SECRET and a 32+ char SESSION_SECRET in your environment variables."
        )
    );
  }

  const ip = await getClientIp();
  const ipRate = checkLoginRateLimit(`cxo:${ip}`);
  if (!ipRate.allowed) {
    redirect(
      "/cxo?error=" +
        encodeURIComponent(
          `Too many invalid codes. Please wait ${ipRate.retryMin} minute(s) and try again.`
        )
    );
  }

  const globalRate = checkGlobalRateLimit();
  if (!globalRate.allowed) {
    redirect(
      "/cxo?error=" +
        encodeURIComponent(
          `Sign-in is temporarily paused for security. Please wait ${globalRate.retryMin} minute(s) and try again.`
        )
    );
  }

  const code = String(formData.get("code") || "").replace(/\s+/g, "");
  if (!/^\d{6}$/.test(code)) {
    redirect(
      "/cxo?error=" +
        encodeURIComponent("Please enter the 6-digit code from Google Authenticator.")
    );
  }

  if (!verifyTotpCode(code)) {
    recordFailedLogin(`cxo:${ip}`);
    recordGlobalFailure();
    redirect(
      "/cxo?error=" +
        encodeURIComponent(
          "Invalid or expired code. Please check Google Authenticator and try again."
        )
    );
  }

  clearFailedLogins(`cxo:${ip}`);
  await setAdminSession("cxo");
  redirect("/cxo/dashboard");
}

export async function logoutCxoAction() {
  await clearAdminSession();
  redirect("/cxo");
}
