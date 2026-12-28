import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Design and Code (DeCo) collects, uses, stores, and protects your information across our website, consultation forms, DeCo Originals, and internship applications.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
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
            <ShieldCheck
              size={12}
              style={{ display: "inline", marginRight: 6, verticalAlign: -2 }}
            />
            LEGAL · LAST UPDATED DECEMBER 2026
          </span>
          <h1>Privacy Policy</h1>
          <p className="legal-lead">
            Design and Code (DeCo), incubated at Atal Incubation Center –
            Pondicherry Engineering College Foundation (AIC-PECF), respects your
            privacy. This policy explains clearly what information we collect
            and how we protect it.
          </p>
        </div>
      </section>

      <section className="legal-body-section">
        <div className="lg-container legal-container">
          <article className="legal-card">
            <h2>1. Information We Collect</h2>
            <p>We only collect information you choose to share or basic anonymous usage metrics:</p>
            <ul>
              <li>
                <strong>Consultation &amp; DeCo Originals Enquiries:</strong>{" "}
                Name, business/organisation or college name, WhatsApp phone
                number, and project or learning inquiry details.
              </li>
              <li>
                <strong>Internship Applications (<code>/internships</code>):</strong>{" "}
                Name, age, gender, contact number, college, degree, interested
                domain, preferred duration, uploaded passport-size photo, resume
                file, optional LinkedIn/GitHub links, and your written answer.
              </li>
              <li>
                <strong>First-Party Website Analytics:</strong> Anonymous random
                visitor and session IDs, page paths visited, coarse device type
                (Desktop/Mobile/Tablet), referring domain, and active time spent
                per section. We do not collect names, emails, or IP profiles in
                analytics.
              </li>
            </ul>

            <h2>2. How We Use Your Information</h2>
            <ul>
              <li>To respond to consultation requests and share scheduling links via WhatsApp or email.</li>
              <li>To review internship applications and coordinate cohorts under DeCo × AIC-PECF.</li>
              <li>To improve page layout, content clarity, and performance using aggregate analytics.</li>
              <li>To generate a downloadable PDF copy of your submitted internship application directly in your browser.</li>
            </ul>

            <h2>3. Storage, Security &amp; Retention</h2>
            <p>
              Form submissions and analytics are stored using access-controlled
              infrastructure (Supabase Postgres with Row Level Security enabled).
              We never sell, rent, or trade your personal information to third
              parties or advertising networks. We retain data only as long as
              needed for inquiries, active internship review, or legal compliance.
            </p>

            <h2>4. Third-Party Services &amp; External Links</h2>
            <p>
              Our website links to external destinations such as WhatsApp
              (<code>wa.me</code>), Cloutation (<code>cloutation.com</code>),
              and showcased client sites. Those services operate under their own
              privacy policies.
            </p>

            <h2>5. Your Rights &amp; Requests</h2>
            <p>
              You may request access to, correction of, or deletion of any
              personal information you submitted through our forms at any time by
              contacting us directly:
            </p>
            <div className="legal-contact-box">
              <div>
                <span>Email</span>
                <a href="mailto:hello@teamdeco.in">hello@teamdeco.in</a>
              </div>
              <div>
                <span>WhatsApp</span>
                <a
                  href="https://wa.me/917010531590"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  +91 70105 31590
                </a>
              </div>
              <div>
                <span>Location</span>
                <strong>AIC-PECF, Pondicherry, India</strong>
              </div>
            </div>
          </article>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
