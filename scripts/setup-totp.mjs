import crypto from "crypto";
import fs from "fs";
import path from "path";
import QRCode from "qrcode";

const BASE32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

function generateBase32Secret(byteLength = 20) {
  const bytes = crypto.randomBytes(byteLength);
  let bits = 0;
  let value = 0;
  let output = "";
  for (let i = 0; i < bytes.length; i++) {
    value = (value << 8) | bytes[i];
    bits += 8;
    while (bits >= 5) {
      output += BASE32[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) output += BASE32[(value << (5 - bits)) & 31];
  return output;
}

const issuer = "Design and Code";
const account = process.env.ADMIN_USER_ID || "admin@teamdeco.in";
const totpSecret = generateBase32Secret(20);
const sessionSecret = crypto.randomBytes(32).toString("hex");

const otpauthUri = `otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(
  account
)}?secret=${totpSecret}&issuer=${encodeURIComponent(
  issuer
)}&algorithm=SHA1&digits=6&period=30`;

const qrSvg = await QRCode.toString(otpauthUri, {
  type: "svg",
  margin: 2,
  width: 240,
  color: { dark: "#1b0a12", light: "#ffffff" },
});

const outDir = path.join(process.cwd(), ".data");
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, "google-authenticator-setup.html");

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Design and Code — Google Authenticator Setup</title>
  <style>
    body { margin:0; min-height:100vh; display:grid; place-items:center; padding:32px; background:#0d060b; color:#f8f2f5; font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; }
    .card { width:min(520px,100%); background:#1b0f17; border:1px solid rgba(255,220,234,.2); border-radius:26px; padding:34px; box-shadow:0 30px 80px rgba(0,0,0,.55); }
    h1 { margin:0 0 8px; font-size:24px; }
    p { margin:0 0 18px; color:rgba(248,242,245,.72); font-size:13.5px; line-height:1.55; }
    .qr { background:#fff; padding:14px; border-radius:18px; display:inline-block; margin:6px 0 18px; }
    .qr svg { display:block; width:210px; height:210px; }
    .box { background:#0c070b; border:1px solid rgba(255,255,255,.14); border-radius:14px; padding:14px 16px; font-family:ui-monospace,Consolas,monospace; font-size:12px; line-height:1.65; color:#ffdce7; word-break:break-all; white-space:pre-wrap; }
    .warn { margin-top:16px; font-size:11.5px; color:#f7cf86; }
  </style>
</head>
<body>
  <div class="card">
    <h1>Google Authenticator Setup</h1>
    <p>1. Open <strong>Google Authenticator</strong> → tap <strong>+</strong> → <strong>Scan a QR code</strong>.<br/>2. Scan the code below, or enter the manual secret key.</p>
    <div class="qr">${qrSvg}</div>
    <p style="margin-bottom:8px;"><strong>Manual key:</strong> <code>${totpSecret}</code></p>
    <p style="margin-bottom:8px;"><strong>Add these Environment Variables in Vercel (and/or <code>.env.local</code>):</strong></p>
    <div class="box">ADMIN_USER_ID=${account}
ADMIN_PASSWORD=CHANGE-THIS-TO-A-STRONG-PASSWORD
SESSION_SECRET=${sessionSecret}
ADMIN_TOTP_SECRET=${totpSecret}</div>
    <p class="warn">Important: After scanning and pasting these into Vercel, delete <code>.data/google-authenticator-setup.html</code>. Never commit secrets to Git.</p>
  </div>
</body>
</html>`;

fs.writeFileSync(outFile, html, "utf8");

console.log("\n=== Design and Code — Google Authenticator 2FA Setup ===");
console.log("QR Setup Page (local, gitignored):", outFile);
console.log("\nManual Key (Base32):", totpSecret);
console.log("SESSION_SECRET:", sessionSecret);
console.log("otpauth URI:", otpauthUri);
console.log("\nOpen .data/google-authenticator-setup.html in your browser to scan the QR code.\n");
