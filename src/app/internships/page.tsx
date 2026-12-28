import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Briefcase, Cpu, Layers3, Sparkles } from "lucide-react";
import { InternshipForm } from "@/components/InternshipForm";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Internships — DeCo × AIC-PECF",
  description:
    "Join DeCo as an Intern — incubated at Atal Incubation Center – Pondicherry Engineering College Foundation (AIC-PECF). Apply across App Dev, Web Dev, ML, Applied AI, IoT and Embedded.",
  alternates: { canonical: "/internships" },
  openGraph: {
    title: "Internships — DeCo × AIC-PECF",
    description:
      "Start your journey with DeCo, incubated at AIC-PECF Pondicherry. Apply for hands-on internships across App Dev, Web Dev, ML, Applied AI, IoT and Embedded.",
    url: "https://teamdeco.in/internships",
    images: [{ url: "/hero-sculpture.jpg", alt: "DeCo × AIC-PECF Internships" }],
  },
};

const HIGHLIGHTS = [
  {
    icon: Layers3,
    title: "Real Products",
    desc: "Work on live software, AI systems and client builds — not dummy exercises.",
  },
  {
    icon: Cpu,
    title: "Hands-on Domains",
    desc: "App Dev, Web Dev, Machine Learning, Applied AI, IoT and Embedded systems.",
  },
  {
    icon: Sparkles,
    title: "Incubation Ecosystem",
    desc: "Exposure to startups, mentors and innovators inside AIC-PECF.",
  },
];

export default function InternshipsPage() {
  return (
    <main className="lg-page int-page">
      <header className="lg-nav-wrap">
        <nav className="lg-nav" aria-label="Internships navigation">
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
            <Link href="/#about">About</Link>
            <Link href="/#services">Services</Link>
            <Link href="/originals">Originals</Link>
          </div>

          <div className="lg-nav-actions">
            <Link href="/" className="lg-nav-ghost">
              <ArrowLeft
                size={13}
                style={{ display: "inline", marginRight: 5, verticalAlign: -2 }}
              />
              Home
            </Link>
            <a href="#apply" className="lg-nav-pill">
              Apply now
            </a>
          </div>
        </nav>
      </header>

      <section className="int-hero">
        <div className="lg-container">
          <div className="int-lockup">
            <Image
              src="/deco-wordmark-dark.png"
              alt="DeCo"
              width={120}
              height={39}
              priority
              className="partner-logo-deco"
            />
            <span className="partner-x" aria-hidden="true">
              ×
            </span>
            <Image
              src="/aic-pecf-logo.png"
              alt="AIC-PECF"
              width={66}
              height={79}
              priority
              className="partner-logo-aic"
            />
          </div>

          <span className="lg-light-eyebrow" style={{ marginTop: 18 }}>
            <Briefcase
              size={11}
              style={{ display: "inline", marginRight: 6, verticalAlign: -1 }}
            />
            JOIN OUR TEAM AS INTERN
          </span>
          <h1>
            Start Your Journey{" "}
            <span className="lg-originals-italic">With Us.</span>
          </h1>
          <p className="int-hero-lead">
            Incubated at{" "}
            <strong>
              Atal Incubation Center – Pondicherry Engineering College
              Foundation (AIC-PECF)
            </strong>
            , DeCo welcomes curious builders to work on real-world software,
            design, AI and hardware-connected projects alongside experienced
            mentors.
          </p>

          <div className="int-highlights">
            {HIGHLIGHTS.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="int-highlight-chip">
                <span className="lg-orig-node-icon">
                  <Icon size={15} />
                </span>
                <div>
                  <strong>{title}</strong>
                  <span>{desc}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="int-form-section" id="apply">
        <div className="lg-container int-form-container">
          <InternshipForm />
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
