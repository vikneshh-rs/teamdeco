import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  Compass,
  FlaskConical,
  GraduationCap,
  Layers3,
  Lightbulb,
  Palette,
  Presentation,
  Rocket,
  Sparkles,
  Users,
  Wrench,
} from "lucide-react";
import {
  DomainsAndProgrammes,
  OriginalsActionTrigger,
  OriginalsFAQ,
  OriginalsProcess,
} from "@/components/OriginalsClient";

export const metadata: Metadata = {
  title: "DeCo Originals — Learn. Experiment. Build. Create.",
  description:
    "DeCo's Learning, Research & Innovation Wing covering Design, Product Development, Machine Learning, Applied AI and Agentic AI.",
};

const BELIEFS = [
  {
    title: "Learn with Clarity",
    desc: "Understand the fundamentals before jumping into tools and frameworks.",
  },
  {
    title: "Experiment with Curiosity",
    desc: "Explore new technologies, test ideas and discover different approaches.",
  },
  {
    title: "Build with Purpose",
    desc: "Apply what you learn through practical assignments, prototypes and projects.",
  },
  {
    title: "Grow through Collaboration",
    desc: "Learn from mentors, peers, collaborative experiences and constructive feedback.",
  },
];

const EXPERIENCES = [
  {
    title: "Structured Programmes",
    desc: "Domain-focused learning experiences that introduce concepts progressively and develop practical skills.",
    icon: Layers3,
  },
  {
    title: "Hands-on Workshops",
    desc: "Interactive technical sessions where participants explore tools, technologies and practical applications.",
    icon: Wrench,
  },
  {
    title: "Project-Based Learning",
    desc: "Opportunities to apply concepts through prototypes, practical assignments and collaborative projects.",
    icon: FlaskConical,
  },
  {
    title: "Institutional Programmes",
    desc: "Customised technology workshops and learning experiences designed for schools, colleges and educational institutions.",
    icon: Building2,
  },
  {
    title: "Technical Demonstrations",
    desc: "Explore emerging technologies through demonstrations, guided experimentation and real-world applications.",
    icon: Presentation,
  },
];

const BEYOND_PATHS = [
  {
    num: "01",
    title: "Industrial Internship Opportunities",
    desc: "Gain exposure to practical technical environments and development activities through available internship opportunities.",
    icon: Briefcase,
  },
  {
    num: "02",
    title: "Project Development Support",
    desc: "Work with the DeCo ecosystem to explore, develop and refine promising project ideas.",
    icon: Rocket,
  },
  {
    num: "03",
    title: "Research & Innovation",
    desc: "Participate in technical exploration, research-oriented activities and prototype development.",
    icon: FlaskConical,
  },
  {
    num: "04",
    title: "Community & Collaboration",
    desc: "Connect with other learners, creators and technology enthusiasts to exchange ideas and work together.",
    icon: Users,
  },
  {
    num: "05",
    title: "Entrepreneurial Exploration",
    desc: "Explore how promising ideas can evolve into products, solutions and potential ventures.",
    icon: Lightbulb,
  },
];

const AUDIENCE = [
  {
    title: "Students",
    desc: "Explore technology beyond academic syllabuses and develop practical skills.",
    icon: GraduationCap,
  },
  {
    title: "Aspiring Developers & Designers",
    desc: "Build technical confidence and develop a portfolio of meaningful projects.",
    icon: Palette,
  },
  {
    title: "Technology Enthusiasts",
    desc: "Experiment with emerging technologies and explore new areas of interest.",
    icon: Sparkles,
  },
  {
    title: "Educational Institutions",
    desc: "Introduce students to practical technology through workshops, demonstrations and customised learning programmes.",
    icon: Building2,
  },
  {
    title: "Aspiring Innovators",
    desc: "Take your ideas further through experimentation, project development and collaboration.",
    icon: Compass,
  },
];

const INSTITUTION_ITEMS = [
  "One-day technology workshops",
  "Multi-day technical programmes",
  "AI and Machine Learning workshops",
  "Design and Product Development sessions",
  "Emerging Technology demonstrations",
  "Project-oriented learning programmes",
];

export default function OriginalsPage() {
  return (
    <main className="lg-page orig-page">
      {/* Sticky Apple Liquid Glass Navbar */}
      <header className="lg-nav-wrap">
        <nav className="lg-nav" aria-label="DeCo Originals navigation">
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
            <a href="#orig-about">About</a>
            <a href="#domains">Domains</a>
            <a href="#programmes">Programmes</a>
            <a href="#orig-process">Process</a>
            <a href="#institutions">Institutions</a>
            <a href="#faq">FAQ</a>
          </div>

          <div className="lg-nav-actions">
            <Link href="/" className="lg-nav-ghost">
              <ArrowLeft
                size={13}
                style={{ display: "inline", marginRight: 5, verticalAlign: -2 }}
              />
              Home
            </Link>
            <a href="#programmes" className="lg-nav-pill">
              Programmes
            </a>
          </div>
        </nav>
      </header>

      {/* Hero / Introduction */}
      <section className="orig-hero">
        <div className="lg-container">
          <div className="orig-hero-grid">
            <div className="orig-hero-copy">
              <div className="lg-originals-logo-wrap">
                <Image
                  src="/deco-originals-logo.png"
                  alt="DeCo Originals"
                  width={235}
                  height={71}
                  priority
                  className="lg-originals-logo"
                />
              </div>
              <span className="lg-light-eyebrow">
                A LEARNING &amp; INNOVATION INITIATIVE BY DECO
              </span>
              <h1 className="orig-hero-title">
                Learn. <span className="lg-originals-italic">Experiment.</span>
                <br />
                Build. Create.
              </h1>
              <p className="orig-hero-lead">
                Technology is evolving. The ability to understand it, experiment
                with it and build something meaningful with it matters more than
                ever.
              </p>
              <p className="orig-hero-body">
                DeCo Originals brings together structured learning, practical
                experimentation and project-based experiences to help aspiring
                creators, developers and technology enthusiasts explore the
                possibilities of modern technology.
              </p>
              <p className="orig-hero-body">
                From Design and Product Development to Machine Learning, Applied
                AI and Agentic AI, we create opportunities to move beyond
                theoretical knowledge and turn ideas into working projects.
              </p>

              <div className="orig-hero-statement">
                Don&apos;t just learn what&apos;s possible.{" "}
                <strong>Learn to make it happen.</strong>
              </div>

              <div className="orig-hero-actions">
                <a href="#programmes" className="lg-split-btn">
                  <span className="lg-split-label">Explore Our Programmes</span>
                  <span className="lg-split-circle" aria-hidden="true">
                    <ArrowRight size={15} />
                  </span>
                </a>
                <OriginalsActionTrigger
                  label="Collaborate With Us"
                  mode="institution"
                  variant="soft"
                  icon="up-right"
                />
              </div>
            </div>

            <div className="orig-hero-visual">
              <div className="lg-orig-halo" aria-hidden="true" />
              <div className="lg-orig-frame">
                <div className="lg-orig-photo-wrap">
                  <Image
                    src="/deco-originals-teaching.jpg"
                    alt="DeCo Originals classroom and studio workshop (temporary placeholder)"
                    fill
                    priority
                    sizes="(max-width: 960px) 100vw, 540px"
                    className="lg-orig-photo"
                  />
                  <div className="lg-orig-photo-overlay" aria-hidden="true" />
                </div>
                <div className="lg-orig-frame-foot">
                  <div className="lg-orig-book-orb" aria-hidden="true">
                    <FlaskConical size={17} strokeWidth={2} />
                  </div>
                  <div>
                    <strong>Learning, Research &amp; Innovation Wing</strong>
                    <span>Placeholder photo · Real classroom photo coming soon</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 01. About DeCo Originals & 02. What We Believe */}
      <section className="orig-about-section" id="orig-about">
        <div className="lg-container">
          <div className="lg-about-intro">
            <div className="lg-about-intro-left">
              <span className="lg-light-eyebrow">01 · ABOUT DECO ORIGINALS</span>
              <h2 className="lg-about-heading">
                Beyond Learning.
                <br />
                <span className="lg-accent-text">Into Building.</span>
              </h2>
            </div>

            <div className="lg-about-intro-right">
              <p className="lg-about-lead">
                DeCo Originals is the learning and innovation wing of DeCo,
                established to make emerging technologies more accessible
                through practical and experience-driven learning.
              </p>
              <div className="lg-about-hairline" aria-hidden="true" />
              <p className="lg-about-body">
                We believe that understanding technology requires more than
                watching demonstrations or studying concepts. It requires
                curiosity, experimentation, problem-solving and the confidence
                to build.
              </p>
              <p className="lg-about-body">
                Our learning experiences combine foundational knowledge, guided
                instruction, hands-on activities and real-world project
                development. Whether someone is beginning their journey in
                technology or exploring advanced concepts in Artificial
                Intelligence, DeCo Originals aims to provide an environment
                where learning leads to creation.
              </p>
            </div>
          </div>

          <div className="orig-beliefs-wrap">
            <div className="orig-section-head">
              <span className="lg-light-eyebrow">02 · WHAT WE BELIEVE</span>
              <h2>
                Knowledge becomes valuable when you{" "}
                <span className="lg-originals-italic">put it into practice.</span>
              </h2>
            </div>

            <div className="orig-beliefs-grid">
              {BELIEFS.map((b, i) => (
                <article key={b.title} className="orig-belief-card">
                  <span className="orig-belief-num">0{i + 1}</span>
                  <h3>{b.title}</h3>
                  <p>{b.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 03. Learning Domains + 04. Our Programmes (Interactive Client Module) */}
      <DomainsAndProgrammes />

      {/* 05. How We Work (5-Stage Animated Orbital Process) */}
      <section className="orig-process-section" id="orig-process">
        <div className="lg-container">
          <div className="orig-section-head centered">
            <span className="lg-light-eyebrow">05 · HOW WE WORK</span>
            <h2>
              From understanding concepts to{" "}
              <span className="lg-accent-text">building something real.</span>
            </h2>
            <p>Our approach follows a simple learning journey.</p>
          </div>

          <OriginalsProcess />
        </div>
      </section>

      {/* 06. Learning Experiences (Photography-Led Layout) */}
      <section className="orig-exp-section" id="experiences">
        <div className="lg-container">
          <div className="orig-section-head">
            <span className="lg-light-eyebrow">06 · LEARNING EXPERIENCES</span>
            <h2>
              Different ways to learn.{" "}
              <span className="lg-originals-italic">More opportunities to create.</span>
            </h2>
          </div>

          <div className="orig-exp-bento">
            <div className="orig-exp-photo-card">
              <Image
                src="/deco-originals-teaching.jpg"
                alt="Hands-on studio workshop at DeCo Originals"
                fill
                sizes="(max-width: 960px) 100vw, 45vw"
                className="orig-exp-img"
              />
              <div className="orig-exp-scrim" aria-hidden="true" />
              <div className="orig-exp-photo-caption">
                <span>STUDIO LEARNING</span>
                <strong>Guided sessions, real builds &amp; honest feedback.</strong>
              </div>
            </div>

            <div className="orig-exp-cards">
              {EXPERIENCES.map(({ title, desc, icon: Icon }) => (
                <article key={title} className="orig-exp-card">
                  <span className="lg-orig-node-icon">
                    <Icon size={16} strokeWidth={1.9} />
                  </span>
                  <div>
                    <h4>{title}</h4>
                    <p>{desc}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 07. Beyond Learning (Opportunity Pathway) */}
      <section className="orig-beyond-section" id="beyond">
        <div className="lg-container">
          <div className="orig-section-head centered">
            <span className="lg-light-eyebrow">07 · BEYOND LEARNING</span>
            <h2>
              Your journey doesn&apos;t have to end with a{" "}
              <span className="lg-originals-italic">certificate.</span>
            </h2>
            <p>
              At DeCo Originals, we encourage learners to take their ideas
              further. Promising and actively involved learners may get
              opportunities to explore:
            </p>
          </div>

          <div className="orig-beyond-grid">
            {BEYOND_PATHS.map(({ num, title, desc, icon: Icon }) => (
              <article key={num} className="orig-beyond-card">
                <div className="orig-beyond-top">
                  <span className="lg-orig-node-icon">
                    <Icon size={16} strokeWidth={1.9} />
                  </span>
                  <span className="orig-belief-num">{num}</span>
                </div>
                <h4>{title}</h4>
                <p>{desc}</p>
              </article>
            ))}
          </div>

          <p className="orig-disclaimer">
            Opportunities are subject to selection, programme availability and
            project requirements.
          </p>
        </div>
      </section>

      {/* 08. Who Can Join? */}
      <section className="orig-who-section" id="who">
        <div className="lg-container">
          <div className="orig-section-head">
            <span className="lg-light-eyebrow">08 · WHO IS IT FOR?</span>
            <h2>
              Curiosity is the only{" "}
              <span className="lg-accent-text">starting point</span> you need.
            </h2>
          </div>

          <div className="orig-who-grid">
            {AUDIENCE.map(({ title, desc, icon: Icon }) => (
              <article key={title} className="orig-who-card">
                <span className="lg-orig-node-icon">
                  <Icon size={16} strokeWidth={1.9} />
                </span>
                <h4>{title}</h4>
                <p>{desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 09. Institutional Collaborations */}
      <section className="orig-inst-section" id="institutions">
        <div className="lg-container">
          <div className="orig-inst-card">
            <div className="orig-inst-copy">
              <span className="lg-light-eyebrow">
                09 · INSTITUTIONAL COLLABORATIONS
              </span>
              <h2>
                Bringing practical technology learning{" "}
                <span className="lg-originals-italic">closer to students.</span>
              </h2>
              <p>
                We collaborate with educational institutions to create engaging,
                application-oriented technology learning experiences. We work
                with institutions to structure learning experiences around their
                students, academic requirements and objectives.
              </p>
              <OriginalsActionTrigger
                label="Partner With DeCo Originals"
                mode="institution"
                variant="solid"
                icon="up-right"
              />
            </div>

            <div className="orig-inst-list-wrap">
              <span className="lg-detail-label">
                Our institutional engagements can include
              </span>
              <ul className="orig-inst-list">
                {INSTITUTION_ITEMS.map((item) => (
                  <li key={item}>
                    <CheckCircle2 size={15} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 10. Frequently Asked Questions */}
      <section className="orig-faq-section" id="faq">
        <div className="lg-container orig-faq-wrap">
          <div className="orig-section-head centered">
            <span className="lg-light-eyebrow">
              10 · FREQUENTLY ASKED QUESTIONS
            </span>
            <h2>Everything you need to know.</h2>
          </div>

          <OriginalsFAQ />
        </div>
      </section>

      {/* 11. Final Call to Action + Footer */}
      <section className="lg-cta-section">
        <div className="lg-container">
          <div className="lg-cta-card">
            <div className="lg-cta-copy">
              <small className="lg-light-eyebrow">DECO ORIGINALS</small>
              <h2>
                Your next idea starts with what you{" "}
                <span className="lg-accent-text">learn today.</span>
              </h2>
              <p>
                Explore new technologies. Challenge what you know. Build
                something you can call your own. DeCo Originals is where
                curiosity meets practical creation.{" "}
                <strong style={{ color: "var(--lg-ink)" }}>
                  Learn. Experiment. Build.
                </strong>
              </p>
            </div>
            <div className="lg-cta-actions">
              <a href="#programmes" className="lg-split-btn">
                <span className="lg-split-label">Explore Programmes</span>
                <span className="lg-split-circle" aria-hidden="true">
                  <ArrowRight size={15} />
                </span>
              </a>
              <OriginalsActionTrigger
                label="Partner With Us"
                mode="institution"
                variant="soft"
                icon="up-right"
              />
            </div>
          </div>

          <footer className="lg-footer">
            <Link href="/" className="lg-brand" aria-label="Design and Code Home">
              <Image
                src="/logo.png"
                alt="DeCo - Crafting Digital Excellence"
                width={86}
                height={34}
                className="lg-footer-logo"
              />
            </Link>
            <span>
              © {new Date().getFullYear()} DeCo Originals · A Learning &amp;
              Innovation Initiative by DeCo
            </span>
            <div className="lg-footer-links">
              <Link href="/">Home</Link>
              <Link href="/#services">Services</Link>
              <Link href="/internships">Internships</Link>
            </div>
          </footer>
        </div>
      </section>
    </main>
  );
}
