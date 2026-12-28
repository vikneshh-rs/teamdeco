import crypto from "crypto";

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

// Track recently accepted timestep per secret hash to prevent 6-digit replay
const USED_STEPS = new Map<string, number>();

export function generateBase32Secret(byteLength = 20): string {
  const bytes = crypto.randomBytes(byteLength);
  let bits = 0;
  let value = 0;
  let output = "";

  for (let i = 0; i < bytes.length; i++) {
    value = (value << 8) | bytes[i];
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }
  return output;
}

export function decodeBase32(input: string): Buffer {
  const cleaned = input.toUpperCase().replace(/[^A-Z2-7]/g, "");
  let bits = 0;
  let value = 0;
  const output: number[] = [];

  for (let i = 0; i < cleaned.length; i++) {
    const idx = BASE32_ALPHABET.indexOf(cleaned[i]);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      output.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(output);
}

export function computeTOTP(secretBase32: string, counter: number, digits = 6): string {
  const key = decodeBase32(secretBase32);
  const buffer = Buffer.alloc(8);
  let tmp = counter;
  for (let i = 7; i >= 0; i--) {
    buffer[i] = tmp & 0xff;
    tmp = Math.floor(tmp / 256);
  }

  const hmac = crypto.createHmac("sha1", key).update(buffer).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const binary =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);

  const otp = binary % Math.pow(10, digits);
  return String(otp).padStart(digits, "0");
}

export function isTotpConfigured(): boolean {
  const secret = process.env.ADMIN_TOTP_SECRET?.replace(/\s+/g, "") || "";
  return secret.length >= 16;
}

/**
 * Verifies a 6-digit RFC 6238 Google Authenticator code with ±1 step (30s) drift tolerance.
 * Uses constant-time comparison and prevents replaying the same timestep.
 */
export function verifyTotpCode(codeInput: string, windowSteps = 1): boolean {
  const secret = process.env.ADMIN_TOTP_SECRET?.replace(/\s+/g, "") || "";
  if (secret.length < 16) return false;

  const code = codeInput.replace(/\s+/g, "");
  if (!/^\d{6}$/.test(code)) return false;

  const currentStep = Math.floor(Date.now() / 1000 / 30);
  const lastUsed = USED_STEPS.get("admin") ?? -1;

  for (let delta = -windowSteps; delta <= windowSteps; delta++) {
    const step = currentStep + delta;
    if (step <= lastUsed) continue;

    const expected = computeTOTP(secret, step, 6);
    if (
      crypto.timingSafeEqual(Buffer.from(code), Buffer.from(expected))
    ) {
      USED_STEPS.set("admin", step);
      return true;
    }
  }

  return false;
}

export function buildOtpAuthUri(
  secretBase32: string,
  account = "admin",
  issuer = "Design and Code"
): string {
  const label = `${encodeURIComponent(issuer)}:${encodeURIComponent(account)}`;
  const params = new URLSearchParams({
    secret: secretBase32,
    issuer,
    algorithm: "SHA1",
    digits: "6",
    period: "30",
  });
  return `otpauth://totp/${label}?${params.toString()}`;
}
