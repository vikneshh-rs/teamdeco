import { cookies } from "next/headers";
import crypto from "crypto";

const INTERN_COOKIE_NAME = "deco_intern_session";

// Sliding-window rate limit per IP for /intern sign-in
const INTERN_FAILED_LOGINS = new Map<string, { count: number; resetAt: number }>();
const MAX_ATTEMPTS = 8;
const LOCKOUT_MS = 15 * 60 * 1000;

export function checkInternLoginRateLimit(key: string): {
  allowed: boolean;
  retryMin: number;
} {
  const entry = INTERN_FAILED_LOGINS.get(key);
  if (!entry) return { allowed: true, retryMin: 0 };
  if (Date.now() > entry.resetAt) {
    INTERN_FAILED_LOGINS.delete(key);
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

export function recordInternFailedLogin(key: string) {
  const entry = INTERN_FAILED_LOGINS.get(key);
  if (!entry || Date.now() > entry.resetAt) {
    INTERN_FAILED_LOGINS.set(key, { count: 1, resetAt: Date.now() + LOCKOUT_MS });
  } else {
    entry.count += 1;
  }
}

export function clearInternFailedLogins(key: string) {
  INTERN_FAILED_LOGINS.delete(key);
}

function getInternSessionSecret(): string | null {
  const secret = process.env.SESSION_SECRET;
  if (secret && secret.length >= 32) return secret;
  // Local dev fallback only when running outside production
  if (process.env.NODE_ENV !== "production") {
    return "dev-only-intern-session-secret-not-for-prod-use-32chars";
  }
  return null;
}

export function getFirstNamePassword(fullName: string): string {
  const first = fullName.trim().split(/\s+/)[0] || "";
  return first.toLowerCase();
}

export function normalizeInternId(id: string): string {
  return id.trim().toUpperCase();
}

export function constantTimeFirstNameMatch(
  inputPassword: string,
  expectedFullName: string
): boolean {
  // Password is strictly the intern's first name in all lowercase letters
  const a = Buffer.from(inputPassword.trim());
  const b = Buffer.from(getFirstNamePassword(expectedFullName));
  if (a.length === 0 || b.length === 0 || a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function isInternAuthReady(): boolean {
  return Boolean(getInternSessionSecret());
}

export async function setInternSession(internId: string, name: string) {
  const secret = getInternSessionSecret();
  if (!secret) {
    throw new Error("SESSION_SECRET must be set (at least 32 characters).");
  }
  const payload = JSON.stringify({
    role: "intern",
    internId: normalizeInternId(internId),
    name,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
  });
  const sig = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  const token = `${Buffer.from(payload).toString("base64url")}.${sig}`;

  const cookieStore = await cookies();
  cookieStore.set(INTERN_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function getInternSession(): Promise<{
  internId: string;
  name: string;
} | null> {
  try {
    const secret = getInternSessionSecret();
    if (!secret) return null;
    const cookieStore = await cookies();
    const token = cookieStore.get(INTERN_COOKIE_NAME)?.value;
    if (!token) return null;

    const [payloadB64, sig] = token.split(".");
    if (!payloadB64 || !sig) return null;

    const payload = Buffer.from(payloadB64, "base64url").toString("utf-8");
    const expected = crypto
      .createHmac("sha256", secret)
      .update(payload)
      .digest("hex");

    if (
      Buffer.from(sig).length !== Buffer.from(expected).length ||
      !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))
    ) {
      return null;
    }

    const data = JSON.parse(payload);
    if (
      data.role === "intern" &&
      typeof data.internId === "string" &&
      typeof data.exp === "number" &&
      Date.now() < data.exp
    ) {
      return { internId: data.internId, name: String(data.name || "") };
    }
  } catch {
    return null;
  }
  return null;
}

export async function clearInternSession() {
  const cookieStore = await cookies();
  cookieStore.delete(INTERN_COOKIE_NAME);
}
