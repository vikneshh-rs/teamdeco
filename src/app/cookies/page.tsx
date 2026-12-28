import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Cookie } from "lucide-react";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description:
    "Details on the minimal cookies and browser storage used by Design and Code (DeCo).",
  alternates: { canonical: "/cookies" },
};

export default function CookiesPage() {
  return (
    <main className="lg-page legal-page">
      <header className="lg-nav-wrap">
        <nav className="lg-nav" aria-label="Legal navigation">
          <Link href="/" className="lg-brand" aria-label="Design and Code Home">
            <Image
              src="/logo.png"
              alt="DeCo - Crafting Digital Excellence"
              width={100}
              height={40}
              priority
              className="lg-brand-logo"
            />
          </Link>

          <div className="lg-nav-links">
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/cookies">Cookies</Link>
          </div>

          <div className="lg-nav-actions">
            <Link href="/" className="lg-nav-ghost">
              <ArrowLeft
                size={13}
                style={{ display: "inline", marginRight: 5, verticalAlign: -2 }}
              />
              Home
            </Link>
          </div>
        </nav>
      </header>

      <section className="legal-hero">
        <div className="lg-container legal-container">
          <span className="lg-light-eyebrow">
            <Cookie
              size={12}
              style={{ display: "inline", marginRight: 6, verticalAlign: -2 }}
            />
            LEGAL · LAST UPDATED DECEMBER 2026
          </span>
          <h1>Cookie Policy</h1>
          <p className="legal-lead">
            We keep browser storage minimal and transparent. We do{" "}
            <strong>not</strong> use third-party advertising cookies or
            cross-site tracking scripts.
          </p>
        </div>
      </section>

      <section className="legal-body-section">
        <div className="lg-container legal-container">
          <article className="legal-card">
            <h2>1. What We Store in Your Browser</h2>
            <div className="legal-table-wrap">
              <table className="legal-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Type</th>
                    <th>Purpose</th>
                    <th>Duration</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><code>deco_cookie_notice_ack</code></td>
                    <td>localStorage</td>
                    <td>Remembers that you dismissed the cookie notice banner.</td>
                    <td>Until cleared</td>
                  </tr>
                  <tr>
                    <td><code>deco_vid</code></td>
                    <td>localStorage</td>
                    <td>Anonymous random visitor ID for privacy-first first-party visitor counts (no personal info).</td>
                    <td>Until cleared</td>
                  </tr>
                  <tr>
                    <td><code>deco_sid</code></td>
                    <td>sessionStorage</td>
                    <td>Anonymous tab session ID to measure active time spent across sections.</td>
                    <td>Current tab session</td>
                  </tr>
                  <tr>
                    <td><code>deco_portal_session</code></td>
                    <td>HTTP-only Cookie</td>
                    <td>Strictly necessary signed authentication cookie used only for authorised admin login.</td>
                    <td>7 days (admin only)</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h2>2. Zero Advertising or Third-Party Trackers</h2>
            <p>
              We do not embed advertising pixels, retargeting tags, or data
              broker scripts on this site. Analytics stay first-party inside our
              own database to help us understand which pages and sections are
              most useful.
            </p>

            <h2>3. Managing or Clearing Cookies &amp; Storage</h2>
            <p>
              You can clear cookies and site storage anytime through your
              browser&apos;s Privacy &amp; Security settings. Clearing{" "}
              <code>deco_vid</code> or <code>deco_sid</code> simply resets
              your anonymous analytics ID and does not prevent you from browsing
              or submitting forms.
            </p>

            <p>
              For more on how we handle personal data, see our{" "}
              <Link href="/privacy" className="legal-inline-link">
                Privacy Policy
              </Link>{" "}
              or reach out at{" "}
              <a href="mailto:hello@teamdeco.in" className="legal-inline-link">
                hello@teamdeco.in
              </a>
              .
            </p>
          </article>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
