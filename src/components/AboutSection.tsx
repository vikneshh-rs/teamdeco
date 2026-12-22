import React from "react";
import Image from "next/image";

const PILLARS = [
  {
    num: "01",
    title: "Design",
    description:
      "Creating intuitive experiences and thoughtful digital identities.",
    image: "/pillar-design.jpg",
    alt: "3D frosted glass curved planes and pearl sphere representing Design",
  },
  {
    num: "02",
    title: "Technology",
    description:
      "Engineering digital products and practical software solutions.",
    image: "/pillar-technology.jpg",
    alt: "3D interlocking frosted glass cubes representing Technology",
  },
  {
    num: "03",
    title: "Innovation",
    description:
      "Exploring AI, automation and emerging technologies.",
    image: "/pillar-innovation.jpg",
    alt: "3D sculpted liquid glass torus ring with pearl core representing Innovation",
  },
];

export function AboutSection() {
  return (
    <section className="lg-about-section" id="about">
      <div className="lg-container">
        {/* Beat 1: Main About Split */}
        <div className="lg-about-intro">
          <div className="lg-about-intro-left">
            <span className="lg-light-eyebrow">ABOUT DECO</span>
            <h2 className="lg-about-heading">
              We Think.
              <br />
              <span className="lg-accent-text">We Design.</span>
              <br />
              We Build.
            </h2>

            <blockquote className="lg-about-quote">
              “We believe great technology isn&apos;t just about what it can do.{" "}
              <strong>It&apos;s about what it can solve.</strong>”
            </blockquote>
          </div>

          <div className="lg-about-intro-right">
            <p className="lg-about-lead">
              DeCo is a technology, design and digital innovation studio focused
              on turning ideas into meaningful digital solutions.
            </p>
            <div className="lg-about-hairline" aria-hidden="true" />
            <p className="lg-about-body">
              We work at the intersection of creativity, engineering and
              emerging technologies to help businesses and entrepreneurs
              transform challenges into opportunities.
            </p>
            <p className="lg-about-body">
              From crafting digital experiences and developing custom software
              to integrating intelligent systems and automation, we bring
              strategy, design and technology together to create solutions that
              make a difference.
            </p>
          </div>
        </div>

        {/* Beat 2: The Three Pillars of DeCo */}
        <div className="lg-pillars-wrap">
          <div className="lg-pillars-head">
            <span className="lg-light-eyebrow">THE THREE PILLARS OF DECO</span>
            <h3>Where craft meets engineering and intelligence.</h3>
          </div>

          <div className="lg-pillars-grid">
            {PILLARS.map(({ num, title, description, image, alt }) => (
              <article className="lg-pillar-card" key={num}>
                <div className="lg-pillar-media">
                  <Image
                    src={image}
                    alt={alt}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="lg-pillar-img"
                  />
                  <span className="lg-pillar-num">{num}</span>
                </div>
                <div className="lg-pillar-body">
                  <h4>{title}</h4>
                  <p>{description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Beat 3: Our Philosophy Monolith */}
        <div className="lg-philosophy-card">
          <div className="lg-philosophy-glow" aria-hidden="true" />
          <span className="lg-light-eyebrow">WHAT WE BELIEVE</span>
          <h3>
            Technology should solve problems.
            <br />
            <span className="lg-philosophy-italic">
              Design should make it meaningful.
            </span>
          </h3>
          <p>
            We don&apos;t believe in building technology just for the sake of
            building it. Every idea deserves clarity, every solution deserves
            purpose, and every experience deserves thoughtful execution.
          </p>
          <span className="lg-philosophy-signoff">
            That&apos;s the thinking behind DeCo.
          </span>
        </div>
      </div>
    </section>
  );
}
