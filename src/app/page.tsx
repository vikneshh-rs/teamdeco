import Link from "next/link";
import Image from "next/image";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Code2,
  MessageCircle,
  Palette,
  Sparkles,
} from "lucide-react";
import {
  HeroParallaxStage,
  WorkShowcaseCarousel,
} from "@/components/LandingInteractive";
import { DiscussIdeaButton } from "@/components/DiscussIdeaModal";
import { ProcessJourney } from "@/components/ProcessJourney";
import { AboutSection } from "@/components/AboutSection";
import { ServicesUniverse } from "@/components/ServicesUniverse";
import { DeCoOriginals } from "@/components/DeCoOriginals";
import { SiteFooter } from "@/components/SiteFooter";

export default function Home() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "https://teamdeco.in/#organization",
        name: "Design and Code",
        alternateName: ["DeCo", "Team DeCo"],
        url: "https://teamdeco.in",
        logo: "https://teamdeco.in/logo.png",
        email: "hello@teamdeco.in",
        telephone: "+91-70105-31590",
        description:
          "Technology, design and digital innovation studio incubated at AIC-PECF, Pondicherry — building custom software, UI/UX & branding, apps, ecommerce/CRM/ERP, landing pages, and AI automations.",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Puducherry",
          addressRegion: "Puducherry",
          addressCountry: "IN",
        },
        sameAs: ["https://cloutation.com"],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "DeCo Services",
          itemListElement: [
            { "@type": "Offer", itemOffered: { "@type": "Service", name: "Custom Software Development" } },
            { "@type": "Offer", itemOffered: { "@type": "Service", name: "UI UX & Branding" } },
            { "@type": "Offer", itemOffered: { "@type": "Service", name: "App Development" } },
            { "@type": "Offer", itemOffered: { "@type": "Service", name: "Ecommerce, CRM, ERP Solutions" } },
            { "@type": "Offer", itemOffered: { "@type": "Service", name: "Landing Pages" } },
            { "@type": "Offer", itemOffered: { "@type": "Service", name: "AI Automations & Agents" } },
          ],
        },
      },
      {
        "@type": "WebSite",
        "@id": "https://teamdeco.in/#website",
        url: "https://teamdeco.in",
        name: "Design and Code",
        publisher: { "@id": "https://teamdeco.in/#organization" },
        inLanguage: "en-IN",
      },
    ],
  };

  return (
    <main className="lg-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Sticky Apple Liquid Glass Navigation */}
      <header className="lg-nav-wrap">
        <nav className="lg-nav" aria-label="Primary navigation">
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
            <a href="#about">About</a>
            <a href="#services">Services</a>
            <a href="#work">Capabilities</a>
            <a href="#standards">Why DeCo</a>
            <a href="#originals">Originals</a>
          </div>

          <div className="lg-nav-actions">
            <a href="mailto:hello@teamdeco.in" className="lg-nav-pill">
              Start project
            </a>
          </div>
        </nav>
      </header>

      {/* Light 3D Hero Section */}
      <section className="lg-hero">
        <div className="lg-container">
          <div className="lg-hero-header">
            <h1 className="lg-hero-title">
              Digital studio that{" "}
              <span className="lg-accent-text">solves real problems,</span>{" "}
              not just builds pages
            </h1>

            <div className="lg-hero-aside">
              <p className="lg-hero-copy">
                We design and engineer custom software, apps, brand experiences
                and AI automations that move your business forward.
              </p>
              <a
                className="lg-split-btn"
                href="mailto:hello@teamdeco.in"
              >
                <span className="lg-split-label">Start a project</span>
                <span className="lg-split-circle" aria-hidden="true">
                  <ArrowRight size={15} />
                </span>
              </a>
            </div>
          </div>

          <HeroParallaxStage>
            <div className="lg-hero-glow" aria-hidden="true" />
            <div className="lg-hero-sculpture-wrap" aria-hidden="true">
              <Image
                src="/hero-sculpture.jpg"
                alt=""
                fill
                priority
                sizes="(max-width: 768px) 100vw, 1280px"
                className="lg-hero-sculpture"
              />
            </div>

            {/* Bottom Center Liquid Glass Scroll Pill */}
            <a href="#about" className="lg-scroll-pill">
              <span>Scroll down</span>
              <ArrowDown size={13} />
            </a>

            {/* Right Floating Studio Highlights */}
            <div className="lg-hero-stat">
              <div className="lg-stat-value">
                6+ <span className="lg-accent-text">disciplines</span>
              </div>
              <p>
                From custom software &amp; UI/UX to ecommerce, ERP and AI agents
              </p>
              <div className="lg-stat-avatars" aria-hidden="true">
                <span>
                  <Code2 size={13} />
                </span>
                <span>
                  <Palette size={13} />
                </span>
                <span>
                  <Sparkles size={13} />
                </span>
              </div>
            </div>
          </HeroParallaxStage>
        </div>
      </section>

      {/* Editorial About DeCo Section */}
      <AboutSection />

      {/* Dark Universe Interactive Solar System "Our Services" Section */}
      <section className="lg-services-band lg-universe-band" id="services">
        <div className="lg-services-ambient" aria-hidden="true" />
        <div className="lg-container lg-services-inner">
          <ServicesUniverse />
        </div>
      </section>

      {/* Light Pearl Interactive Showcase Carousel */}
      <section className="lg-work-section" id="work">
        <div className="lg-container">
          <div className="lg-section-head">
            <h2>
              An example of how{" "}
              <span className="lg-accent-text">we craft</span>
            </h2>
            <p>
              Live landing pages built across healthcare, education, events,
              innovation, and real estate. Click any project to inspect the
              problem solved, business impact, and live site.
            </p>
          </div>

          <WorkShowcaseCarousel />
        </div>
      </section>

      {/* Our Product — Burgundy Liquid Glass Cloutation Showcase */}
      <section className="lg-product-section" id="products">
        <div className="lg-container">
          <div className="lg-product-card">
            <div className="lg-product-glow" aria-hidden="true" />

            <div className="lg-product-main">
              <div className="lg-product-copy">
                <span className="lg-dark-eyebrow" style={{ marginBottom: 10 }}>
                  OUR PRODUCT · BY DECO
                </span>

                <h2 className="lg-product-meet">Meet Cloutation</h2>

                <h3 className="lg-product-headline">
                  Turn Every Customer Interaction Into an{" "}
                  <span>Opportunity.</span>
                </h3>

                <p className="lg-product-lead">
                  Cloutation is a digital growth and customer engagement
                  solution by DeCo, designed to help businesses strengthen their
                  online presence, manage customer interactions and turn digital
                  engagement into meaningful business opportunities.
                </p>

                <p className="lg-product-body">
                  By bringing together customer engagement, digital visibility
                  and business-focused automation, Cloutation helps businesses
                  build stronger connections with their audiences and create
                  better customer experiences.
                </p>

                <div className="lg-product-pillars">
                  <span>More Visibility.</span>
                  <span>Better Engagement.</span>
                  <span>Stronger Connections.</span>
                </div>
              </div>

              {/* Right Logo Showcase over Burgundy Gradient */}
              <div className="lg-product-logo-stage">
                <div className="lg-product-logo-halo" aria-hidden="true" />
                <Image
                  src="/cloutation-logo.png"
                  alt="Cloutation"
                  width={340}
                  height={57}
                  className="lg-product-logo-img"
                />
                <span className="lg-product-logo-domain">cloutation.com</span>
              </div>
            </div>

            <div className="lg-product-foot">
              <div className="lg-product-cta-group">
                <a
                  href="https://cloutation.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lg-product-btn-primary"
                >
                  <span>Explore Cloutation</span>
                  <ArrowUpRight size={15} />
                </a>
                <a
                  href="https://wa.me/917010531590?text=Hi%2C%20Wanna%20Book%20Cloutation%20for%20my%20Business%2C%20Lets%20Discuss"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lg-product-btn-wa"
                >
                  <MessageCircle size={15} />
                  <span>Cloutation for your Business</span>
                </a>
              </div>

              <div className="lg-product-incubating">
                <span className="lg-incubation-dot" aria-hidden="true" />
                <span>Few products in incubation — launching soon.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Frosted Liquid Glass Cards Over Ambient 3D Blossom */}
      <section className="lg-standards-section" id="standards">
        <div className="lg-standards-bg" aria-hidden="true">
          <Image
            src="/ambient-petal.jpg"
            alt=""
            fill
            sizes="100vw"
            className="lg-standards-petal"
          />
        </div>

        <div className="lg-container lg-standards-inner">
          <ProcessJourney />
        </div>
      </section>

      {/* DeCo Originals — Learning & Innovation Initiative */}
      <DeCoOriginals />

      {/* AIC-PECF Strategic Partnership & Internships Section */}
      <section className="partner-section" id="partnership">
        <div className="lg-container">
          <div className="partner-card">
            <div className="partner-glow" aria-hidden="true" />
            <div className="partner-top">
              <span className="lg-light-eyebrow">INCUBATED AT AIC-PECF</span>
              <div className="partner-logos">
                <Image
                  src="/deco-wordmark-dark.png"
                  alt="DeCo"
                  width={132}
                  height={43}
                  className="partner-logo-deco"
                />
                <span className="partner-x" aria-hidden="true">
                  ×
                </span>
                <Image
                  src="/aic-pecf-logo.png"
                  alt="Atal Incubation Center – Pondicherry Engineering College Foundation (AIC-PECF)"
                  width={76}
                  height={91}
                  className="partner-logo-aic"
                />
              </div>
              <h2>
                We are incubated at{" "}
                <span className="lg-accent-text">
                  Atal Incubation Center – Pondicherry Engineering College
                  Foundation.
                </span>
              </h2>
            </div>

            <div className="partner-divider" aria-hidden="true" />

            <div className="partner-intern-row">
              <div className="partner-intern-copy">
                <span className="lg-light-eyebrow" style={{ marginBottom: 6 }}>
                  JOIN OUR TEAM AS INTERN
                </span>
                <h3>Start your Journey with us.</h3>
                <p>
                  Build real-world products across App Dev, Web Dev, Machine
                  Learning, Applied AI, IoT and Embedded systems alongside the
                  DeCo &amp; AIC-PECF ecosystem.
                </p>
              </div>
              <Link href="/internships" className="lg-split-btn">
                <span className="lg-split-label">Apply for Internships</span>
                <span className="lg-split-circle" aria-hidden="true">
                  <ArrowRight size={15} />
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Refined Liquid Glass Closing Statement & Footer */}
      <section className="lg-cta-section">
        <div className="lg-container">
          <div className="lg-cta-card">
            <div className="lg-cta-copy">
              <small className="lg-light-eyebrow">THE DECO MINDSET</small>
              <h2>
                Ideas are everywhere.
                <br />
                <span className="lg-accent-text">
                  Execution makes the difference.
                </span>
              </h2>
              <p>
                We bring the thinking, creativity and engineering needed to turn
                them into something real.
              </p>
            </div>
            <div className="lg-cta-actions">
              <DiscussIdeaButton
                label="Let's create something meaningful."
                variant="solid"
                icon="up-right"
              />
            </div>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
