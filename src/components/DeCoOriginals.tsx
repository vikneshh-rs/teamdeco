"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowUpRight,
  BookOpen,
  Code2,
  FlaskConical,
  Palette,
  Sparkles,
} from "lucide-react";

const TRACKS = [
  "Design",
  "Product Development",
  "Machine Learning",
  "Applied AI",
  "Agentic AI",
];

const FLOATING_NODES = [
  { label: "Design", icon: Palette, className: "lg-orig-node-design" },
  { label: "AI", icon: Sparkles, className: "lg-orig-node-ai" },
  { label: "Coding", icon: Code2, className: "lg-orig-node-code" },
  { label: "Experiment", icon: FlaskConical, className: "lg-orig-node-lab" },
];

export function DeCoOriginals() {
  const sectionRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
        }
      },
      { threshold: 0.16 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="originals"
      className={`lg-originals-section ${visible ? "is-visible" : ""}`}
    >
      <div className="lg-originals-bg" aria-hidden="true" />
      <div className="lg-container">
        <div className="lg-originals-grid">
          {/* Left Editorial Narrative */}
          <div className="lg-originals-copy">
            <div className="lg-originals-logo-wrap">
              <Image
                src="/deco-originals-logo.png"
                alt="DeCo Originals"
                width={215}
                height={65}
                className="lg-originals-logo"
              />
            </div>
            <h2 className="lg-originals-title">
              Learn.{" "}
              <span className="lg-originals-italic">Experiment.</span>{" "}
              Build.
            </h2>

            <p className="lg-originals-lead">
              A learning and innovation initiative by DeCo, created for curious
              minds who want to go beyond conventional learning.
            </p>

            <p className="lg-originals-body">
              From Design and Product Development to Machine Learning, Applied
              AI and Agentic AI, we bring technology closer to people through
              practical learning, guided experimentation and project-based
              experiences.
            </p>

            <div className="lg-originals-statement">
              <strong>Not just learning technology. Building with it.</strong>
              <span>Explore a world of possibilities with DeCo Originals.</span>
            </div>

            <div className="lg-originals-tracks" aria-label="Learning tracks">
              {TRACKS.map((track) => (
                <span key={track}>{track}</span>
              ))}
            </div>

            <div className="lg-originals-actions">
              <Link href="/originals" className="lg-split-btn">
                <span className="lg-split-label">Explore DeCo Originals</span>
                <span className="lg-split-circle" aria-hidden="true">
                  <ArrowUpRight size={15} />
                </span>
              </Link>
            </div>
          </div>

          {/* Right Placeholder Workshop Stage + Gently Floating Glass Nodes */}
          <div className="lg-originals-stage">
            <div className="lg-orig-halo" aria-hidden="true" />

            {/* Main Liquid Glass Placeholder Photo Frame (easy swap via public/deco-originals-teaching.jpg) */}
            <div className="lg-orig-frame">
              <div className="lg-orig-photo-wrap">
                <Image
                  src="/deco-originals-teaching.jpg"
                  alt="DeCo Originals workshop and mentoring session (temporary placeholder)"
                  fill
                  sizes="(max-width: 960px) 100vw, 540px"
                  className="lg-orig-photo"
                />
                <div className="lg-orig-photo-overlay" aria-hidden="true" />
              </div>

              <div className="lg-orig-frame-foot">
                <div className="lg-orig-book-orb" aria-hidden="true">
                  <BookOpen size={17} strokeWidth={2} />
                </div>
                <div>
                  <strong>Hands-on Studio Sessions</strong>
                  <span>Placeholder photo · Workshop photography coming soon</span>
                </div>
              </div>
            </div>

            {/* 4 Gently Floating 3D Liquid Glass Discipline Nodes */}
            {FLOATING_NODES.map(({ label, icon: Icon, className }) => (
              <div className={`lg-orig-node ${className}`} key={label}>
                <span className="lg-orig-node-icon">
                  <Icon size={15} strokeWidth={2} />
                </span>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
