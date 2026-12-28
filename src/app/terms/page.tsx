import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, FileText } from "lucide-react";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Terms of Use",
  description:
    "Terms and conditions for accessing Design and Code (DeCo), DeCo Originals, and submitting internship or project inquiries.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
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
            <FileText
              size={12}
              style={{ display: "inline", marginRight: 6, verticalAlign: -2 }}
            />
            LEGAL · LAST UPDATED DECEMBER 2026
          </span>
          <h1>Terms of Use</h1>
          <p className="legal-lead">
            By accessing this website, DeCo Originals, or submitting an enquiry
            or internship application, you agree to the following straightforward
            terms.
          </p>
        </div>
      </section>

      <section className="legal-body-section">
        <div className="lg-container legal-container">
          <article className="legal-card">
            <h2>1. Use of This Website</h2>
            <p>
              This website presents the services, products, learning initiatives,
              and internship opportunities offered by Design and Code (DeCo).
              You agree to use it lawfully and not attempt to disrupt, scrape,
              or gain unauthorised access to any protected routes or APIs.
            </p>

            <h2>2. Intellectual Property</h2>
            <p>
              Unless stated otherwise, all original copy, branding, custom 3D
              artwork, designs, code, and logos (including DeCo, DeCo Originals,
              and Cloutation) belong to Design and Code. Partner and client
              marks (including AIC-PECF and showcased project names) remain the
              property of their respective owners.
            </p>

            <h2>3. Enquiries &amp; Project Engagements</h2>
            <p>
              Submitting a consultation request or WhatsApp message expresses
              interest and does not constitute a binding contract. Project
              scope, pricing, timelines, and deliverables are confirmed only
              through a separate written agreement.
            </p>

            <h2>4. DeCo Originals &amp; Internship Applications</h2>
            <ul>
              <li>
                All information, photos, and resumes submitted through{" "}
                <code>/internships</code> must be accurate and belong to you.
              </li>
              <li>
                Submitting an application or registering interest in DeCo
                Originals does not guarantee selection, placement, or cohort
                availability. Opportunities are subject to review and current
                program capacity.
              </li>
              <li>
                Programmes marked <em>Upcoming</em> or <em>Coming Soon</em> may
                change in duration, delivery mode, or schedule.
              </li>
            </ul>

            <h2>5. External Links &amp; Disclaimer</h2>
            <p>
              We showcase live websites and link to external services (such as
              WhatsApp and Cloutation). We are not responsible for the content,
              uptime, or policies of third-party websites. Content on this site
              is provided &ldquo;as is&rdquo; without warranties of any kind.
            </p>

            <h2>6. Governing Law &amp; Updates</h2>
            <p>
              These terms are governed by the laws of India, with jurisdiction
              in Puducherry. We may update these terms as our products and
              services evolve; continued use after changes constitutes
              acceptance.
            </p>

            <div className="legal-contact-box">
              <div>
                <span>Questions about these terms</span>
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
            </div>
          </article>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
