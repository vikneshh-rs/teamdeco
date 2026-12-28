import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import crypto from "crypto";

const SESSION_COOKIE_NAME = "deco_portal_session";
const PENDING_2FA_COOKIE_NAME = "deco_portal_2fa_pending";

// Lightweight sliding-window brute-force guard (per IP + global, in-memory)
const FAILED_LOGINS = new Map<string, { count: number; resetAt: number }>();
const MAX_ATTEMPTS = 5;
const MAX_GLOBAL_ATTEMPTS = 25;
const LOCKOUT_MS = 15 * 60 * 1000;

export function checkGlobalRateLimit(): { allowed: boolean; retryMin: number } {
  const entry = FAILED_LOGINS.get("__global__");
  if (!entry) return { allowed: true, retryMin: 0 };
  if (Date.now() > entry.resetAt) {
    FAILED_LOGINS.delete("__global__");
    return { allowed: true, retryMin: 0 };
  }
  if (entry.count >= MAX_GLOBAL_ATTEMPTS) {
    return {
      allowed: false,
      retryMin: Math.max(1, Math.ceil((entry.resetAt - Date.now()) / 60000)),
    };
  }
  return { allowed: true, retryMin: 0 };
}

export function recordGlobalFailure() {
  const entry = FAILED_LOGINS.get("__global__");
  if (!entry || Date.now() > entry.resetAt) {
    FAILED_LOGINS.set("__global__", { count: 1, resetAt: Date.now() + LOCKOUT_MS });
  } else {
    entry.count += 1;
  }
}

export function checkLoginRateLimit(key: string): { allowed: boolean; retryMin: number } {
  const entry = FAILED_LOGINS.get(key);
  if (!entry) return { allowed: true, retryMin: 0 };
  if (Date.now() > entry.resetAt) {
    FAILED_LOGINS.delete(key);
    return { allowed: true, retryMin: 0 };
  }
  if (entry.count >= MAX_ATTEMPTS) {
    return {
      allowed: false,
      retryMin: Math.max(1, Math.ceil((entry.resetAt - Date.now()) / 60000)),
    };
  }
  return { allowed: true, retryMin: 0 };
}

export function recordFailedLogin(key: string) {
  const entry = FAILED_LOGINS.get(key);
  if (!entry || Date.now() > entry.resetAt) {
    FAILED_LOGINS.set(key, { count: 1, resetAt: Date.now() + LOCKOUT_MS });
  } else {
    entry.count += 1;
  }
}

export function clearFailedLogins(key: string) {
  FAILED_LOGINS.delete(key);
}

function getSessionSecret(): string | null {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) return null;
  return secret;
}

export function isCxoAuthConfigured(): boolean {
  const totp = process.env.ADMIN_TOTP_SECRET?.replace(/\s+/g, "") || "";
  return totp.length >= 16 && Boolean(getSessionSecret());
}

export function isAuthConfigured(): boolean {
  const hasEnvAdmin = Boolean(
    process.env.ADMIN_USER_ID &&
      process.env.ADMIN_PASSWORD &&
      getSessionSecret()
  );
  const hasSupabase = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
  return isCxoAuthConfigured() || hasEnvAdmin || hasSupabase;
}

export function verifyEnvAdminCredentials(userId: string, password: string): boolean {
  const expectedUser = process.env.ADMIN_USER_ID;
  const expectedPass = process.env.ADMIN_PASSWORD;
  if (!expectedUser || !expectedPass || !getSessionSecret()) return false;

  const userBuf = Buffer.from(userId);
  const expUserBuf = Buffer.from(expectedUser);
  const passBuf = Buffer.from(password);
  const expPassBuf = Buffer.from(expectedPass);

  const userMatch =
    userBuf.length === expUserBuf.length &&
    crypto.timingSafeEqual(userBuf, expUserBuf);
  const passMatch =
    passBuf.length === expPassBuf.length &&
    crypto.timingSafeEqual(passBuf, expPassBuf);

  return userMatch && passMatch;
}

export function generateToken(payload: string): string {
  const secret = getSessionSecret();
  if (!secret) {
    throw new Error("SESSION_SECRET must be set (at least 32 characters).");
  }
  const signature = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");
  return `${Buffer.from(payload).toString("base64url")}.${signature}`;
}

export function verifyToken(token: string): boolean {
  try {
    const secret = getSessionSecret();
    if (!secret) return false;
    const [payloadB64, signature] = token.split(".");
    if (!payloadB64 || !signature) return false;
    const payload = Buffer.from(payloadB64, "base64url").toString("utf-8");
    const expected = crypto
      .createHmac("sha256", secret)
      .update(payload)
      .digest("hex");
    if (
      Buffer.from(signature).length === Buffer.from(expected).length &&
      crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))
    ) {
      const data = JSON.parse(payload);
      if (data.exp && Date.now() < data.exp) {
        return true;
      }
    }
  } catch {
    return false;
  }
  return false;
}

export async function setPending2FACookie(identifier: string) {
  const cookieStore = await cookies();
  const payload = JSON.stringify({
    user: identifier,
    purpose: "2fa_pending",
    exp: Date.now() + 1000 * 60 * 5, // 5 minutes
  });
  const token = generateToken(payload);

  cookieStore.set(PENDING_2FA_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 5,
  });
}

export async function getPending2FAUser(): Promise<string | null> {
  try {
    const secret = getSessionSecret();
    if (!secret) return null;
    const cookieStore = await cookies();
    const token = cookieStore.get(PENDING_2FA_COOKIE_NAME)?.value;
    if (!token) return null;
    const [payloadB64, signature] = token.split(".");
    if (!payloadB64 || !signature) return null;
    const payload = Buffer.from(payloadB64, "base64url").toString("utf-8");
    const expected = crypto
      .createHmac("sha256", secret)
      .update(payload)
      .digest("hex");
    if (
      Buffer.from(signature).length === Buffer.from(expected).length &&
      crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))
    ) {
      const data = JSON.parse(payload);
      if (
        data.purpose === "2fa_pending" &&
        data.user &&
        data.exp &&
        Date.now() < data.exp
      ) {
        return String(data.user);
      }
    }
  } catch {
    return null;
  }
  return null;
}

export async function clearPending2FACookie() {
  const cookieStore = await cookies();
  cookieStore.delete(PENDING_2FA_COOKIE_NAME);
}

export async function verifyAdminSession(): Promise<boolean> {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (sessionToken && verifyToken(sessionToken)) {
    return true;
  }

  return false;
}

export async function setAdminSession(identifier: string) {
  const cookieStore = await cookies();
  const payload = JSON.stringify({
    user: identifier,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
  });
  const token = generateToken(payload);

  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearAdminSession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
  cookieStore.delete(PENDING_2FA_COOKIE_NAME);

  try {
    const supabase = await createClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
  } catch {
    // Ignore error
  }
}
