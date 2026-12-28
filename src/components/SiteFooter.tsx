import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Mail, MapPin, MessageCircle } from "lucide-react";
import { DiscussIdeaButton } from "@/components/DiscussIdeaModal";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="sf-wrap">
      <div className="sf-glow" aria-hidden="true" />
      <div className="lg-container sf-inner">
        <div className="sf-grid">
          {/* Column 1: Brand & Incubation */}
          <div className="sf-brand-col">
            <Link href="/" className="sf-logo-link" aria-label="Design and Code Home">
              <Image
                src="/deco-wordmark-dark.png"
                alt="DeCo"
                width={118}
                height={39}
                className="sf-logo-img"
              />
            </Link>
            <p className="sf-tagline">
              <strong>Design and Code</strong> — Crafting Digital Excellence.
              Custom software, product design, landing pages and practical AI
              built to solve real business problems.
            </p>
            <div className="sf-incubated-pill">
              <span className="sf-incubated-dot" aria-hidden="true" />
              <span>Incubated at AIC-PECF</span>
            </div>
          </div>

          {/* Column 2: Explore */}
          <div className="sf-col">
            <h4>Explore</h4>
            <ul>
              <li>
                <Link href="/#about">About DeCo</Link>
              </li>
              <li>
                <Link href="/#services">Our Services</Link>
              </li>
              <li>
                <Link href="/#work">Our Work</Link>
              </li>
              <li>
                <Link href="/#standards">How We Build</Link>
              </li>
              <li>
                <Link href="/#products">Cloutation</Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Initiatives */}
          <div className="sf-col">
            <h4>Ecosystem</h4>
            <ul>
              <li>
                <Link href="/originals">DeCo Originals</Link>
              </li>
              <li>
                <Link href="/internships">Internships</Link>
              </li>
              <li>
                <a
                  href="https://cloutation.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sf-ext"
                >
                  cloutation.com <ArrowUpRight size={12} />
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Connect */}
          <div className="sf-col sf-connect-col">
            <h4>Get in Touch</h4>
            <ul className="sf-contact-list">
              <li>
                <a href="mailto:hello@teamdeco.in">
                  <Mail size={14} />
                  <span>hello@teamdeco.in</span>
                </a>
              </li>
              <li>
                <a
                  href="https://wa.me/917010531590"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle size={14} />
                  <span>+91 70105 31590</span>
                </a>
              </li>
              <li className="sf-loc">
                <MapPin size={14} />
                <span>AIC-PECF, Pondicherry, India</span>
              </li>
            </ul>
            <div className="sf-cta-slot">
              <DiscussIdeaButton label="Discuss your idea" variant="dark" />
            </div>
          </div>
        </div>

        {/* Subtle Oversized Editorial Wordmark */}
        <div className="sf-wordmark" aria-hidden="true">
          Design &amp; Code
        </div>

        {/* Bottom Legal Bar */}
        <div className="sf-bottom">
          <span>© {year} Design and Code. All rights reserved.</span>
          <div className="sf-legal-links">
            <Link href="/privacy">Privacy Policy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/cookies">Cookies</Link>
          </div>
          <div className="sf-bottom-meta">
            <span>DeCo × AIC-PECF</span>
            <span aria-hidden="true">·</span>
            <span>Pondicherry, India</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
