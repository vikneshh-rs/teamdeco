"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import {
  ArrowUpRight,
  Globe,
  Target,
  TrendingUp,
  X,
} from "lucide-react";

interface ShowcaseProject {
  id: string;
  name: string;
  sector: string;
  domainLabel: string;
  url: string;
  image: string;
  problem: string;
  impact: string;
  deliverables: string[];
}

const PROJECTS: ShowcaseProject[] = [
  {
    id: "01",
    name: "Naalvar Diagnostics Drugs",
    sector: "Healthcare & Soap Manufacturing",
    domainLabel: "naalvardd.in",
    url: "https://naalvardd.in",
    image: "/work-card-1.jpg",
    problem:
      "The manufacturer needed a credible, structured online presence to clearly differentiate its handcrafted antifungal and veterinary care soap lines for human and animal hygiene.",
    impact:
      "Established a trustworthy digital storefront narrative that makes product benefits easy to discover and positions Naalvar professionally for distributors, pharmacies, and direct buyers.",
    deliverables: ["Landing Page", "Product Positioning", "Responsive UI"],
  },
  {
    id: "02",
    name: "SF Academy of Excellence",
    sector: "Education · Pondicherry",
    domainLabel: "sfae.in",
    url: "https://sfae.in",
    image: "/work-card-2.jpg",
    problem:
      "Parents and prospective students needed a clear, modern first impression showcasing the academy's innovative learning philosophy and holistic development approach.",
    impact:
      "Elevated brand credibility with a calm, high-clarity landing experience that helps families quickly understand programmes and reach out with confidence.",
    deliverables: ["Landing Page", "Brand Storytelling", "Mobile-First UX"],
  },
  {
    id: "03",
    name: "Maayol Events",
    sector: "Event Management · Auroville",
    domainLabel: "maayolevents.in",
    url: "https://maayolevents.in",
    image: "/work-card-3.jpg",
    problem:
      "With weddings, corporate galas, decor, catering, and production spanning South India, Maayol needed a cohesive web presence reflecting elegance and simplifying event inquiries.",
    impact:
      "Delivered a polished showcase aligned with 'Where Elegance Meets Execution', making services scannable and streamlining direct calls and inquiries for prospective clients.",
    deliverables: ["Landing Page", "Service Showcase", "Inquiry Flow"],
  },
  {
    id: "04",
    name: "Zephyr PTU",
    sector: "Tech Symposium · PTU Puducherry",
    domainLabel: "zephyrptu.site",
    url: "https://zephyrptu.site",
    image: "/work-card-4.jpg",
    problem:
      "Organizing a campus technical symposium and hackathon required a single energetic hub where student participants could understand events, guidelines, and schedules without scattered flyers.",
    impact:
      "Created a centralized, modern event landing page that elevated symposium visibility across campuses and gave attendees a clean entry point for discovery and registration.",
    deliverables: ["Event Landing Page", "Schedule Clarity", "Fast Deployment"],
  },
  {
    id: "05",
    name: "Puduvai Industry Innovation Challenge",
    sector: "Atal Incubation Centre · AIC-PECF",
    domainLabel: "aicpecf-piic.vercel.app",
    url: "https://aicpecf-piic.vercel.app/",
    image: "/work-card-1.jpg",
    problem:
      "Startups and industry partners needed a focused digital platform to clearly communicate real industrial problem statements and attract serious challenge submissions.",
    impact:
      "Provided an authoritative, structured challenge portal that strengthened institutional credibility and made participation pathways effortless for founders and partners.",
    deliverables: ["Challenge Landing Page", "Information Hierarchy", "Vercel Launch"],
  },
  {
    id: "06",
    name: "Pondy Promoters",
    sector: "Real Estate · Pondicherry",
    domainLabel: "pondypromoters.in",
    url: "https://pondypromoters.in",
    image: "/work-card-3.jpg",
    problem:
      "Local property buyers needed a clean, distraction-free landing page to browse real estate offerings and build trust quickly without cluttered listing portals.",
    impact:
      "Shipped a crisp, conversion-focused real estate landing experience designed to highlight property value clearly and capture higher-intent buyer inquiries.",
    deliverables: ["Real Estate UI", "Lead-First Layout", "Responsive Build"],
  },
  {
    id: "07",
    name: "Ask Inventor",
    sector: "Product & UI Redesign",
    domainLabel: "ask-inventor.vercel.app",
    url: "https://ask-inventor-git-ui-redesign-vikneshh-s.vercel.app/",
    image: "/work-card-2.jpg",
    problem:
      "The existing interface needed a sharper, more intuitive visual hierarchy to make navigating questions, ideas, and inventor interactions feel effortless and modern.",
    impact:
      "Reimagined the experience with a cleaner, refined UI system that improves readability, strengthens product trust, and delivers a cohesive modern aesthetic.",
    deliverables: ["UI Redesign", "Design System", "Interactive Layout"],
  },
];

export function HeroParallaxStage({ children }: { children: React.ReactNode }) {
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let rafId = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const handleMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };

    const handleLeave = () => {
      targetX = 0;
      targetY = 0;
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.06;
      currentY += (targetY - currentY) * 0.06;
      el.style.setProperty("--px", currentX.toFixed(4));
      el.style.setProperty("--py", currentY.toFixed(4));
      rafId = requestAnimationFrame(tick);
    };

    el.addEventListener("pointermove", handleMove);
    el.addEventListener("pointerleave", handleLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      el.removeEventListener("pointermove", handleMove);
      el.removeEventListener("pointerleave", handleLeave);
    };
  }, []);

  return (
    <div ref={stageRef} className="lg-hero-stage">
      {children}
    </div>
  );
}

export function WorkShowcaseCarousel() {
  const [selected, setSelected] = useState<ShowcaseProject | null>(null);

  useEffect(() => {
    if (!selected) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selected]);

  return (
    <>
      <div className="lg-bento-grid">
        {PROJECTS.map((project, idx) => {
          const bentoClass = `lg-bento-item-${idx + 1}`;
          const isHero = idx === 0;
          const isWide = idx === 3 || idx === 5;
          const isDarkWide = idx === 5;

          return (
            <button
              key={project.id}
              type="button"
              className={`lg-bento-card ${bentoClass} ${
                isHero ? "is-hero" : isWide ? "is-wide" : "is-compact"
              } ${isDarkWide ? "is-dark" : ""}`}
              onClick={() => setSelected(project)}
              aria-label={`Inspect case study for ${project.name}`}
            >
              {isHero ? (
                <>
                  <Image
                    src={project.image}
                    alt={project.name}
                    fill
                    sizes="(max-width: 980px) 100vw, 50vw"
                    className="lg-bento-bg-img"
                  />
                  <div className="lg-bento-hero-scrim" aria-hidden="true" />
                  <div className="lg-bento-hero-top">
                    <span className="lg-bento-tag">LANDING PAGE · #{project.id}</span>
                    <span className="lg-bento-domain-pill">
                      <Globe size={11} /> {project.domainLabel}
                    </span>
                  </div>
                  <div className="lg-bento-hero-bottom">
                    <span className="lg-bento-sector-light">{project.sector}</span>
                    <h3>{project.name}</h3>
                    <p>{project.impact}</p>
                    <span className="lg-bento-hero-cta">
                      View problem &amp; impact <ArrowUpRight size={14} />
                    </span>
                  </div>
                </>
              ) : isWide ? (
                <>
                  <div className="lg-bento-wide-media">
                    <Image
                      src={project.image}
                      alt={project.name}
                      fill
                      sizes="(max-width: 980px) 100vw, 28vw"
                      className="lg-work-img"
                    />
                    <span className="lg-case-domain">
                      <Globe size={11} /> {project.domainLabel}
                    </span>
                  </div>
                  <div className="lg-bento-wide-body">
                    <div className="lg-bento-mini-meta">
                      <span>LANDING PAGE</span>
                      <span>#{project.id}</span>
                    </div>
                    <h3>{project.name}</h3>
                    <p className="lg-bento-wide-sector">{project.sector}</p>
                    <p className="lg-bento-wide-snippet">{project.impact}</p>
                    <span className="lg-case-cta">
                      View problem &amp; impact <ArrowUpRight size={13} />
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div className="lg-bento-compact-media">
                    <Image
                      src={project.image}
                      alt={project.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1080px) 50vw, 25vw"
                      className="lg-work-img"
                    />
                    <div className="lg-work-media-top">
                      <span>LANDING PAGE</span>
                      <span>#{project.id}</span>
                    </div>
                    <span className="lg-case-domain">
                      <Globe size={11} /> {project.domainLabel}
                    </span>
                  </div>
                  <div className="lg-case-body">
                    <h3>{project.name}</h3>
                    <p>{project.sector}</p>
                    <span className="lg-case-cta">
                      View problem &amp; impact <ArrowUpRight size={13} />
                    </span>
                  </div>
                </>
              )}
            </button>
          );
        })}
      </div>

      {/* Light Apple Liquid Glass Project Impact Modal (Portal) */}
      {selected &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="lg-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="case-modal-title"
            onClick={() => setSelected(null)}
          >
            <div
              className="lg-detail-panel lg-case-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="lg-detail-close"
                onClick={() => setSelected(null)}
                aria-label="Close project details"
              >
                <X size={16} />
              </button>

              <div className="lg-case-modal-banner">
                <Image
                  src={selected.image}
                  alt={selected.name}
                  fill
                  sizes="580px"
                  className="lg-case-modal-banner-img"
                />
                <div className="lg-case-modal-scrim" aria-hidden="true" />
                <div className="lg-case-modal-banner-meta">
                  <span className="lg-case-pill">
                    LANDING PAGE · #{selected.id}
                  </span>
                  <span className="lg-case-domain-pill">
                    <Globe size={11} /> {selected.domainLabel}
                  </span>
                </div>
              </div>

              <div className="lg-case-modal-head">
                <h3 id="case-modal-title">{selected.name}</h3>
                <p>{selected.sector}</p>
              </div>

              <div className="lg-case-blocks">
                <div className="lg-case-block">
                  <div className="lg-case-block-label">
                    <Target size={14} /> Problem Solved
                  </div>
                  <p>{selected.problem}</p>
                </div>

                <div className="lg-case-block is-impact">
                  <div className="lg-case-block-label">
                    <TrendingUp size={14} /> Business Impact
                  </div>
                  <p>{selected.impact}</p>
                </div>
              </div>

              <div className="lg-detail-tags lg-case-tags">
                {selected.deliverables.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>

              <div className="lg-detail-actions">
                <a
                  href={selected.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lg-detail-primary lg-case-visit"
                >
                  <span>Visit Live Site</span>
                  <ArrowUpRight size={16} />
                </a>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
