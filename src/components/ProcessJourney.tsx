"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Code2,
  FileText,
  Lightbulb,
  MessageSquareText,
  Rocket,
  TrendingUp,
} from "lucide-react";

const STEPS = [
  {
    num: "01",
    title: "Consult & Discover",
    description: "We understand your goals, ideas and real bottlenecks.",
    icon: MessageSquareText,
    offsetClass: "lg-step-1",
  },
  {
    num: "02",
    title: "Plan & Strategise",
    description: "Clear roadmap, architecture and milestone dates mapped upfront.",
    icon: Lightbulb,
    offsetClass: "lg-step-2",
  },
  {
    num: "03",
    title: "Design & Develop",
    description: "Clean interfaces and scalable software built in focused sprints.",
    icon: Code2,
    offsetClass: "lg-step-3",
  },
  {
    num: "04",
    title: "Test & Refine",
    description: "Thorough QA, speed tuning and your feedback until it feels right.",
    icon: CheckCircle2,
    offsetClass: "lg-step-4",
  },
  {
    num: "05",
    title: "Deploy & Launch",
    description: "Confident production release, handover and full ownership.",
    icon: Rocket,
    offsetClass: "lg-step-5",
  },
  {
    num: "06",
    title: "Support & Grow",
    description: "Long-term improvements, monitoring and AI-powered scale.",
    icon: TrendingUp,
    offsetClass: "lg-step-6",
  },
];

export function ProcessJourney() {
  const [sectionHovered, setSectionHovered] = useState(false);
  const [activeStep, setActiveStep] = useState<string>("03");

  return (
    <div
      className={`lg-journey ${sectionHovered ? "is-hovered" : ""}`}
      onMouseEnter={() => setSectionHovered(true)}
      onMouseLeave={() => setSectionHovered(false)}
    >
      {/* Left Orbital Liquid Glass Hub */}
      <div className="lg-hub-col">
        <div className="lg-hub-orbit-wrap">
          <div className="lg-hub-ring" aria-hidden="true">
            <span className="lg-hub-ring-dot" />
          </div>
          <div className="lg-hub-glow" aria-hidden="true" />

          <div className="lg-hub-orb">
            <span className="lg-hub-eyebrow">TEAM DECO</span>
            <h2>
              How we <span className="lg-accent-text">build</span>
              <br />
              <span className="lg-accent-text">things</span> right
            </h2>
            <div className="lg-hub-divider" aria-hidden="true" />
            <p>A seamless, transparent journey from idea to impact.</p>
          </div>
        </div>

        {/* Dedicated Client Portal Liquid Glass Callout */}
        <Link href="/client" className="lg-portal-glass">
          <div className="lg-portal-glass-head">
            <span className="lg-portal-live">
              <span className="lg-portal-dot" aria-hidden="true" />
              Client Portal included
            </span>
            <ArrowUpRight size={15} className="lg-portal-arrow" />
          </div>
          <p className="lg-portal-copy">
            Every project comes with a dedicated Client Portal so you can track
            your live status, meeting minutes &amp; key dates anytime.
          </p>
          <div className="lg-portal-chips">
            <span>
              <CheckCircle2 size={12} /> Project status
            </span>
            <span>
              <FileText size={12} /> Meeting minutes
            </span>
            <span>
              <CalendarDays size={12} /> Dates
            </span>
          </div>
        </Link>
      </div>

      {/* Right Curved Arc of Animated Liquid Glass Step Capsules */}
      <div className="lg-arc-col">
        {/* Decorative curved glowing orbital connector */}
        <svg
          className="lg-arc-svg"
          viewBox="0 0 180 560"
          fill="none"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="lgArcGrad" x1="0" y1="0" x2="0" y2="560" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#d97a92" stopOpacity="0.22" />
              <stop offset="28%" stopColor="#c84260" stopOpacity="0.7" />
              <stop offset="72%" stopColor="#d97a92" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#c84260" stopOpacity="0.22" />
            </linearGradient>
            <linearGradient id="lgArcBeam" x1="0" y1="0" x2="0" y2="560" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ff9fb6" stopOpacity="0" />
              <stop offset="50%" stopColor="#d84568" stopOpacity="1" />
              <stop offset="100%" stopColor="#ff9fb6" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M 30 36 C 58 76, 70 104, 84 132 C 102 168, 116 196, 118 228 C 120 264, 120 296, 118 332 C 116 364, 102 392, 84 428 C 70 456, 58 484, 30 524"
            stroke="url(#lgArcGrad)"
            strokeWidth="2"
            strokeLinecap="round"
            className="lg-arc-base"
          />
          <path
            d="M 30 36 C 58 76, 70 104, 84 132 C 102 168, 116 196, 118 228 C 120 264, 120 296, 118 332 C 116 364, 102 392, 84 428 C 70 456, 58 484, 30 524"
            stroke="url(#lgArcBeam)"
            strokeWidth="3"
            strokeLinecap="round"
            className="lg-arc-pulse"
          />
        </svg>

        <ol className="lg-steps-list">
          {STEPS.map(({ num, title, description, icon: Icon, offsetClass }) => {
            const isActive = activeStep === num;
            return (
              <li
                key={num}
                className={`lg-step-item ${offsetClass} ${isActive ? "is-active" : ""}`}
                onMouseEnter={() => setActiveStep(num)}
                onFocus={() => setActiveStep(num)}
              >
                <div className="lg-step-orb" aria-hidden="true">
                  <Icon size={20} strokeWidth={1.9} />
                </div>
                <div className="lg-step-capsule">
                  <span className="lg-step-num">{num}</span>
                  <span className="lg-step-sep" aria-hidden="true" />
                  <div className="lg-step-copy">
                    <h3>{title}</h3>
                    <p>{description}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
