"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Code2,
  LayoutTemplate,
  Palette,
  ShoppingBag,
  Smartphone,
  X,
} from "lucide-react";
import { ConsultationModal } from "@/components/DiscussIdeaModal";

interface ServiceNode {
  id: string;
  num: string;
  shortLabel: string;
  title: string;
  subtitle?: string;
  badge?: string;
  oneLiner: string;
  overview: string;
  deliverables: string[];
  idealFor: string[];
  accent: string;
  icon: React.ComponentType<{ size?: number; strokeWidth?: number }>;
  orbitRx: number;
  orbitRy: number;
}

const SERVICE_NODES: ServiceNode[] = [
  {
    id: "custom-software",
    num: "01",
    shortLabel: "Custom Software",
    title: "Custom Software Development",
    subtitle: "That Solves your Problem",
    oneLiner:
      "Tailored software built around your real bottlenecks, replacing manual work with reliable systems.",
    overview:
      "Off-the-shelf tools force your business to adapt to them. We architect custom web platforms, internal engines and API ecosystems designed precisely around how your team operates—removing friction, spreadsheets and guesswork.",
    deliverables: [
      "Workflow discovery & technical architecture",
      "Full-stack custom web applications & APIs",
      "Role-based dashboards & live reporting",
      "Cloud deployment, testing & ongoing support",
    ],
    idealFor: ["Operations teams", "Growing startups", "Manual workflows"],
    accent: "#e589a3",
    icon: Code2,
    orbitRx: 420,
    orbitRy: 146,
  },
  {
    id: "ui-ux-branding",
    num: "02",
    shortLabel: "UI UX & Branding",
    title: "UI UX & Branding",
    oneLiner:
      "Distinctive brand identities and intuitive interfaces designed around how your users actually think.",
    overview:
      "Great design makes complex technology feel effortless. We pair timeless visual identity with Apple-grade interface architecture so your product builds instant trust and turns first impressions into lasting loyalty.",
    deliverables: [
      "Brand identity, typography & visual language",
      "Wireframes & interactive Figma prototypes",
      "Scalable component & design systems",
      "Conversion-focused web & product UI",
    ],
    idealFor: ["New ventures", "Product redesigns", "SaaS platforms"],
    accent: "#f2b8c9",
    icon: Palette,
    orbitRx: 420,
    orbitRy: 146,
  },
  {
    id: "app-development",
    num: "03",
    shortLabel: "App Development",
    title: "App Development",
    oneLiner:
      "Fast, dependable mobile and web apps crafted for smooth experiences across every device.",
    overview:
      "From concept to App Store and production web, we build fluid, responsive applications with tactile animations, rock-solid offline resilience and architectures ready for real-world scale.",
    deliverables: [
      "Cross-platform iOS, Android & web apps",
      "Real-time sync, auth & push notifications",
      "Performance tuning & clean native feel",
      "Store launch, telemetry & iterations",
    ],
    idealFor: ["Consumer apps", "Field teams", "On-demand services"],
    accent: "#e6a0b6",
    icon: Smartphone,
    orbitRx: 420,
    orbitRy: 146,
  },
  {
    id: "commerce-crm-erp",
    num: "04",
    shortLabel: "Commerce / CRM / ERP",
    title: "Ecommerce, CRM, ERP Solutions",
    oneLiner:
      "Unified storefronts, customer pipelines and internal platforms that keep your business connected.",
    overview:
      "When orders, inventory, sales leads and finances live in separate silos, speed drops. We unify your storefronts, CRM pipelines and ERP modules into one calm, connected command center.",
    deliverables: [
      "High-converting custom ecommerce storefronts",
      "Lead pipelines, follow-ups & CRM automation",
      "Inventory, billing & multi-branch ERP tools",
      "Payment gateway, shipping & webhook sync",
    ],
    idealFor: ["D2C brands", "Multi-location ops", "B2B distributors"],
    accent: "#dc7e99",
    icon: ShoppingBag,
    orbitRx: 420,
    orbitRy: 146,
  },
  {
    id: "landing-pages",
    num: "05",
    shortLabel: "Landing Pages",
    title: "Landing Pages",
    oneLiner:
      "Sharp, high-converting pages built to capture attention and turn visitors into inquiries.",
    overview:
      "Your landing page is your highest-leverage salesperson. We craft editorial storytelling, bespoke 3D visuals, razor-fast performance and frictionless inquiry flows engineered to convert.",
    deliverables: [
      "Persuasive narrative & conversion copy flow",
      "Custom Apple-inspired glass & motion design",
      "Sub-second SEO-friendly Next.js builds",
      "WhatsApp, lead-form & analytics wiring",
    ],
    idealFor: ["Product launches", "Ad campaigns", "Founder showcases"],
    accent: "#f5c7d4",
    icon: LayoutTemplate,
    orbitRx: 420,
    orbitRy: 146,
  },
  {
    id: "ai-automations",
    num: "06",
    shortLabel: "AI & Agents",
    title: "AI Automations & Agents",
    badge: "AI",
    oneLiner:
      "Smart workflows and autonomous agents that eliminate repetitive tasks and accelerate execution.",
    overview:
      "Practical AI applied where it genuinely pays off—from autonomous lead qualification and WhatsApp booking agents to internal copilots that summarize meetings, draft reports and run routine ops 24/7.",
    deliverables: [
      "Custom AI agents for support & lead triage",
      "Automated WhatsApp, CRM & email workflows",
      "Knowledge-base RAG & internal copilots",
      "Human-in-the-loop guardrails & monitoring",
    ],
    idealFor: ["Sales teams", "Support ops", "High-volume workflows"],
    accent: "#ff9db7",
    icon: Bot,
    orbitRx: 420,
    orbitRy: 146,
  },
];

// Deterministic twinkling background stars so SSR/hydration match 100%
const STARS = [
  { top: "9%", left: "8%", size: 2, delay: "0s" },
  { top: "14%", left: "26%", size: 1.5, delay: "1.1s" },
  { top: "11%", left: "58%", size: 2, delay: "0.4s" },
  { top: "18%", left: "79%", size: 1.5, delay: "2.2s" },
  { top: "24%", left: "91%", size: 2.5, delay: "1.7s" },
  { top: "36%", left: "6%", size: 1.5, delay: "0.8s" },
  { top: "44%", left: "19%", size: 2, delay: "2.8s" },
  { top: "33%", left: "86%", size: 1.5, delay: "0.3s" },
  { top: "58%", left: "11%", size: 2.5, delay: "1.5s" },
  { top: "64%", left: "34%", size: 1.5, delay: "0.9s" },
  { top: "61%", left: "74%", size: 2, delay: "2.4s" },
  { top: "73%", left: "92%", size: 1.5, delay: "1.3s" },
  { top: "82%", left: "21%", size: 2, delay: "0.6s" },
  { top: "86%", left: "48%", size: 1.5, delay: "2.0s" },
  { top: "79%", left: "68%", size: 2.5, delay: "1.0s" },
  { top: "28%", left: "44%", size: 1.5, delay: "3.1s" },
  { top: "49%", left: "62%", size: 1.5, delay: "1.9s" },
  { top: "90%", left: "82%", size: 2, delay: "0.2s" },
];

export function ServicesUniverse() {
  const stageRef = useRef<HTMLDivElement>(null);
  const planetRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const angleRef = useRef<number>(Math.PI / 2 - 0); // Planet 0 starts front-center (90deg)
  const pausedRef = useRef<boolean>(false);

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [spotlightIdx, setSpotlightIdx] = useState<number>(0);
  const [selectedService, setSelectedService] = useState<ServiceNode | null>(null);
  const [consultOpen, setConsultOpen] = useState(false);
  const [consultIdea, setConsultIdea] = useState("");

  // Sync pause state with hover or open panel
  useEffect(() => {
    pausedRef.current = hoveredIdx !== null || selectedService !== null;
  }, [hoveredIdx, selectedService]);

  // Continuous 3D elliptical solar system orbit animation
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let rafId = 0;
    let lastTime = performance.now();
    let currentFront = 0;

    const positionPlanets = (baseAngle: number) => {
      const stage = stageRef.current;
      if (!stage) return;
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      const rx = Math.min(w * 0.41, 470);
      const ry = Math.min(h * 0.34, 152);
      const tilt = -0.09; // subtle futuristic diagonal solar plane

      let maxDepth = -Infinity;
      let frontIdx = 0;

      SERVICE_NODES.forEach((_, idx) => {
        const el = planetRefs.current[idx];
        if (!el) return;

        const theta = baseAngle + (idx * Math.PI * 2) / SERVICE_NODES.length;
        const rawX = Math.cos(theta) * rx;
        const rawY = Math.sin(theta) * ry;
        const depth = Math.sin(theta); // +1 front spotlight, -1 behind Sun

        // Apply slight orbital inclination
        const x = rawX * Math.cos(tilt) - rawY * Math.sin(tilt);
        const y = rawX * Math.sin(tilt) + rawY * Math.cos(tilt);

        const normDepth = (depth + 1) / 2; // 0 (back) -> 1 (front)
        const scale = 0.72 + normDepth * 0.4;
        const opacity = 0.56 + normDepth * 0.44;
        const zIndex = Math.round(10 + normDepth * 30);

        el.style.transform = `translate3d(calc(-50% + ${x.toFixed(
          2
        )}px), calc(-50% + ${y.toFixed(2)}px), 0) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(zIndex);

        if (depth > maxDepth) {
          maxDepth = depth;
          frontIdx = idx;
        }
      });

      if (frontIdx !== currentFront) {
        currentFront = frontIdx;
        setSpotlightIdx(frontIdx);
      }
    };

    positionPlanets(angleRef.current);

    if (prefersReduced) return;

    const angularSpeed = 0.2; // calm, graceful cosmic revolution (rad/s)

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!pausedRef.current) {
        angleRef.current += angularSpeed * dt;
      }

      positionPlanets(angleRef.current);
      rafId = requestAnimationFrame(tick);
    };

    const handleResize = () => positionPlanets(angleRef.current);
    window.addEventListener("resize", handleResize);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // Lock scroll & support Escape when detailed service panel is open
  useEffect(() => {
    if (!selectedService) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedService(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [selectedService]);

  const handleOpenConsult = useCallback((serviceTitle?: string) => {
    setSelectedService(null);
    setConsultIdea(
      serviceTitle
        ? `Interested in ${serviceTitle} — looking to discuss scope and next steps.`
        : ""
    );
    setConsultOpen(true);
  }, []);

  // Active floating Light Apple Glass card: hovered takes priority, else front spotlight planet
  const activeIdx = hoveredIdx !== null ? hoveredIdx : spotlightIdx;
  const activeService = SERVICE_NODES[activeIdx];
  const ActiveIcon = activeService.icon;

  return (
    <div className="lg-uni-wrap">
      {/* Subtle twinkling starfield */}
      <div className="lg-uni-stars" aria-hidden="true">
        {STARS.map((s, i) => (
          <span
            key={i}
            style={{
              top: s.top,
              left: s.left,
              width: `${s.size}px`,
              height: `${s.size}px`,
              animationDelay: s.delay,
            }}
          />
        ))}
      </div>

      {/* Futuristic centered section heading */}
      <div className="lg-uni-header">
        <h2>Our Services</h2>
        <p>
          Six specialized disciplines orbiting one core goal — solving your
          business problem.
        </p>
        <div className="lg-uni-hint">
          Hover a planet to preview · Click to open full service details
        </div>
      </div>

      {/* Desktop 3D Solar System Stage */}
      <div className="lg-uni-stage" ref={stageRef}>
        {/* Inclined Elliptical Orbit Rings */}
        <div className="lg-uni-orbits" aria-hidden="true">
          <div className="lg-uni-orbit-ring ring-main" />
          <div className="lg-uni-orbit-ring ring-inner" />
          <div className="lg-uni-orbit-ring ring-outer" />
        </div>

        {/* Central 3D DeCo Sun Object */}
        <div className="lg-uni-sun" aria-label="DeCo core">
          <div className="lg-sun-corona" aria-hidden="true" />
          <div className="lg-sun-art" aria-hidden="true">
            <Image
              src="/services-sculpture.jpg"
              alt=""
              fill
              sizes="210px"
              className="lg-sun-art-img"
            />
          </div>
          <div className="lg-sun-core-glass">
            <span className="lg-sun-brand">DeCo</span>
            <span className="lg-sun-sub">Core Ecosystem</span>
          </div>
        </div>

        {/* 6 Continuously Revolving Service Planets */}
        {SERVICE_NODES.map((node, idx) => {
          const Icon = node.icon;
          const isActive = idx === activeIdx;
          const isHovered = idx === hoveredIdx;
          return (
            <button
              key={node.id}
              type="button"
              ref={(el) => {
                planetRefs.current[idx] = el;
              }}
              className={`lg-planet ${isActive ? "is-spotlight" : ""} ${
                isHovered ? "is-hovered" : ""
              }`}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              onFocus={() => setHoveredIdx(idx)}
              onBlur={() => setHoveredIdx(null)}
              onClick={() => setSelectedService(node)}
              aria-label={`${node.title}: click for full service details`}
            >
              <span
                className="lg-planet-orb"
                style={{
                  boxShadow: isActive
                    ? `0 0 34px ${node.accent}88, 0 12px 30px rgba(0,0,0,0.45), inset 0 2px 3px rgba(255,255,255,0.95)`
                    : `0 10px 24px rgba(0,0,0,0.38), inset 0 2px 3px rgba(255,255,255,0.9)`,
                }}
              >
                <Icon size={20} strokeWidth={1.9} />
                {node.badge && <em className="lg-planet-badge">{node.badge}</em>}
              </span>
              <span className="lg-planet-label">{node.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Light-Theme Apple Liquid Glass Card (auto-shows for front planet, switches on hover) */}
      <div className="lg-uni-card-dock">
        <button
          type="button"
          key={activeService.id}
          className="lg-uni-apple-card"
          onClick={() => setSelectedService(activeService)}
          onMouseEnter={() => setHoveredIdx(activeIdx)}
          onMouseLeave={() => setHoveredIdx(null)}
        >
          <div className="lg-uni-card-left">
            <span className="lg-uni-card-icon">
              <ActiveIcon size={20} strokeWidth={1.9} />
            </span>
            <div className="lg-uni-card-text">
              <div className="lg-uni-card-meta">
                <span>{activeService.num} / 06</span>
                {activeService.badge && (
                  <span className="lg-uni-card-pill">{activeService.badge}</span>
                )}
                {hoveredIdx !== null ? (
                  <span className="lg-uni-card-mode">Previewing</span>
                ) : (
                  <span className="lg-uni-card-mode">In Orbit Spotlight</span>
                )}
              </div>
              <h3>
                {activeService.title}
                {activeService.subtitle && (
                  <span className="lg-uni-card-sub">
                    {" "}
                    — {activeService.subtitle}
                  </span>
                )}
              </h3>
              <p>{activeService.oneLiner}</p>
            </div>
          </div>

          <span className="lg-uni-card-cta">
            Explore <ArrowRight size={14} />
          </span>
        </button>
      </div>

      {/* Quick jump dots / mobile planet selector */}
      <div className="lg-uni-mobile-list" aria-label="All services">
        {SERVICE_NODES.map((node, idx) => {
          const Icon = node.icon;
          const isActive = idx === activeIdx;
          return (
            <button
              key={node.id}
              type="button"
              className={`lg-uni-chip ${isActive ? "is-active" : ""}`}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              onClick={() => setSelectedService(node)}
            >
              <Icon size={13} />
              <span>{node.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Centered "Discuss your idea" CTA */}
      <div className="lg-services-cta-center">
        <button
          type="button"
          onClick={() => handleOpenConsult()}
          className="lg-split-btn lg-split-btn-dark"
        >
          <span className="lg-split-label">Discuss your idea</span>
          <span className="lg-split-circle" aria-hidden="true">
            <ArrowRight size={15} />
          </span>
        </button>
      </div>

      {/* Detailed Light Apple Liquid Glass Service Panel (Portal) */}
      {selectedService &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="lg-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="service-detail-title"
            onClick={() => setSelectedService(null)}
          >
            <div
              className="lg-detail-panel"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="lg-detail-close"
                onClick={() => setSelectedService(null)}
                aria-label="Close service details"
              >
                <X size={16} />
              </button>

              <div className="lg-detail-top">
                <div className="lg-detail-icon">
                  <selectedService.icon size={24} strokeWidth={1.9} />
                </div>
                <div>
                  <span className="lg-detail-eyebrow">
                    SERVICE {selectedService.num} / 06
                    {selectedService.badge ? ` · ${selectedService.badge}` : ""}
                  </span>
                  <h3 id="service-detail-title">{selectedService.title}</h3>
                  {selectedService.subtitle && (
                    <span className="lg-detail-sub">
                      {selectedService.subtitle}
                    </span>
                  )}
                </div>
              </div>

              <p className="lg-detail-overview">{selectedService.overview}</p>

              <div className="lg-detail-section">
                <span className="lg-detail-label">What&apos;s included</span>
                <ul>
                  {selectedService.deliverables.map((item) => (
                    <li key={item}>
                      <CheckCircle2 size={15} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg-detail-section">
                <span className="lg-detail-label">Ideal for</span>
                <div className="lg-detail-tags">
                  {selectedService.idealFor.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
              </div>

              <div className="lg-detail-actions">
                <button
                  type="button"
                  className="lg-detail-primary"
                  onClick={() => handleOpenConsult(selectedService.title)}
                >
                  <span>Schedule a call for this service</span>
                  <ArrowRight size={15} />
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Shared Consultation Modal */}
      <ConsultationModal
        open={consultOpen}
        onClose={() => setConsultOpen(false)}
        initialIdea={consultIdea}
      />
    </div>
  );
}
