"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  Building2,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  Clock,
  Code2,
  Compass,
  Cpu,
  GraduationCap,
  Layers3,
  Lightbulb,
  Loader2,
  MessageCircle,
  Palette,
  Presentation,
  Rocket,
  Sparkles,
  Wrench,
  X,
} from "lucide-react";

export interface DomainItem {
  num: string;
  key: string;
  title: string;
  description: string;
  topics: string[];
  image: string;
  alt: string;
}

export interface ProgrammeItem {
  id: string;
  title: string;
  domain: string;
  status: "Open" | "Upcoming" | "Coming Soon";
  level: string;
  duration: string;
  mode: string;
  summary: string;
  overview: string;
  highlights: string[];
  iconKey: "sparkles" | "palette" | "cpu" | "bot" | "code" | "layers";
}

export const DOMAINS: DomainItem[] = [
  {
    num: "01",
    key: "design",
    title: "Design & Product Development",
    description: "Learn how ideas become meaningful digital experiences.",
    topics: [
      "Design Thinking",
      "UI/UX Design",
      "Wireframing and Prototyping",
      "Product Development",
      "Design Systems",
      "Digital Product Strategy",
    ],
    image: "/pillar-design.jpg",
    alt: "3D frosted glass curved planes representing Design & Product Development",
  },
  {
    num: "02",
    key: "ml",
    title: "Machine Learning & Data Science",
    description:
      "Understand how data can be transformed into meaningful insights and intelligent systems.",
    topics: [
      "Python for Data Science",
      "Data Analysis and Visualisation",
      "Statistical Foundations",
      "Machine Learning Algorithms",
      "Model Development",
      "Practical ML Applications",
    ],
    image: "/domain-ml.jpg",
    alt: "3D translucent glass layers and spheres representing Machine Learning & Data Science",
  },
  {
    num: "03",
    key: "ai",
    title: "Applied Artificial Intelligence",
    description:
      "Move beyond AI concepts and explore how intelligent systems can solve practical problems.",
    topics: [
      "Generative AI",
      "Large Language Models",
      "Prompt Engineering",
      "AI Application Development",
      "RAG and Knowledge Systems",
      "AI-powered Applications",
    ],
    image: "/pillar-innovation.jpg",
    alt: "3D liquid glass torus ring with pearl core representing Applied Artificial Intelligence",
  },
  {
    num: "04",
    key: "agentic",
    title: "Agentic AI",
    description:
      "Explore the next generation of intelligent systems that can reason, use tools and execute multi-step workflows.",
    topics: [
      "AI Agents",
      "Agentic Workflows",
      "n8n Automation",
      "LangGraph",
      "Model Context Protocol (MCP)",
      "Multi-Agent Systems",
      "AI Governance and Guardrails",
    ],
    image: "/domain-agentic.jpg",
    alt: "3D connected frosted glass spheres representing Agentic AI",
  },
];

export const PROGRAMMES: ProgrammeItem[] = [
  {
    id: "dcx-eleven",
    title: "DCX Eleven",
    domain: "design",
    status: "Open",
    level: "Beginner",
    duration: "Foundational",
    mode: "Workshop / Hybrid",
    summary:
      "An introductory learning experience designed to introduce learners to digital technologies, creative thinking and practical innovation.",
    overview:
      "Built for curious beginners taking their first real step into technology, DCX Eleven blends creative exploration, hands-on exposure and guided mini-challenges.",
    highlights: [
      "Creative thinking & digital literacy",
      "Overview of modern design, web & AI tools",
      "Guided hands-on mini-project",
      "Clear next-step roadmap into deeper domains",
    ],
    iconKey: "sparkles",
  },
  {
    id: "ui-ux-product",
    title: "UI/UX Designing & Product Development",
    domain: "design",
    status: "Upcoming",
    level: "Beginner – Intermediate",
    duration: "Multi-week",
    mode: "Online / Offline",
    summary:
      "Explore the process of transforming ideas into user-centred digital products through research, design, prototyping and product thinking.",
    overview:
      "Move step-by-step from understanding users and sketching wireframes to crafting scalable design systems and interactive prototypes ready for engineering.",
    highlights: [
      "Design thinking & user research fundamentals",
      "Wireframing, visual hierarchy & prototyping",
      "Design systems & component architecture",
      "Capstone digital product prototype",
    ],
    iconKey: "palette",
  },
  {
    id: "ml-data-science",
    title: "Machine Learning & Data Science",
    domain: "ml",
    status: "Upcoming",
    level: "Intermediate",
    duration: "Multi-week",
    mode: "Hybrid",
    summary:
      "Develop an understanding of data, algorithms and intelligent models through practical exercises and project-based learning.",
    overview:
      "Bridge statistics and practical Python coding to explore datasets, train reliable machine learning models and solve concrete real-world problems.",
    highlights: [
      "Python, data wrangling & visual storytelling",
      "Statistical intuition & core ML algorithms",
      "Model evaluation, tuning & experimentation",
      "End-to-end applied ML mini-project",
    ],
    iconKey: "cpu",
  },
  {
    id: "applied-ai",
    title: "Applied AI",
    domain: "ai",
    status: "Open",
    level: "Beginner – Intermediate",
    duration: "Cohort / Workshop",
    mode: "Online / Offline",
    summary:
      "Explore modern AI tools, LLMs and practical application development to understand how artificial intelligence can be integrated into real-world solutions.",
    overview:
      "Turn AI concepts into working software—covering prompt architecture, API orchestration, RAG knowledge systems and real product integrations.",
    highlights: [
      "Generative AI & LLM integration patterns",
      "Prompt engineering & structured outputs",
      "RAG pipelines & knowledge retrieval",
      "Ship a functional AI-powered application",
    ],
    iconKey: "layers",
  },
  {
    id: "build-your-own-llm",
    title: "Build Your Own LLM",
    domain: "ai",
    status: "Coming Soon",
    level: "Intermediate – Advanced",
    duration: "Intensive Lab",
    mode: "Hybrid",
    summary:
      "Understand the foundations of Large Language Models and explore the process of building language-model systems through guided technical experimentation.",
    overview:
      "Peek underneath the hood of modern transformers through structured experiments covering tokenization, attention mechanics, fine-tuning and inference.",
    highlights: [
      "Tokenization, embeddings & transformer basics",
      "Hands-on model architecture walkthrough",
      "Training loops & fine-tuning experiments",
      "Evaluation, optimization & serving basics",
    ],
    iconKey: "code",
  },
  {
    id: "agentic-ai",
    title: "Agentic AI",
    domain: "agentic",
    status: "Upcoming",
    level: "Intermediate – Advanced",
    duration: "Multi-week / Lab",
    mode: "Online / Offline",
    summary:
      "Explore AI agents, automation frameworks, tool integrations and intelligent workflows through practical implementation.",
    overview:
      "Design and orchestrate autonomous multi-step AI systems using LangGraph, n8n, Model Context Protocol (MCP), tool use and practical governance guardrails.",
    highlights: [
      "Agent reasoning loops & tool integration",
      "Workflow orchestration with n8n & LangGraph",
      "Model Context Protocol (MCP) & multi-agent flows",
      "AI governance, safety & human-in-the-loop controls",
    ],
    iconKey: "bot",
  },
];

const HOW_STEPS = [
  {
    num: "01",
    title: "Explore",
    desc: "Understand the technology, its fundamentals and its real-world applications.",
    icon: Compass,
  },
  {
    num: "02",
    title: "Learn",
    desc: "Participate in structured sessions, demonstrations and guided technical instruction.",
    icon: Lightbulb,
  },
  {
    num: "03",
    title: "Experiment",
    desc: "Work with tools, frameworks and practical exercises to develop technical confidence.",
    icon: Wrench,
  },
  {
    num: "04",
    title: "Build",
    desc: "Apply your knowledge through projects, prototypes and collaborative activities.",
    icon: Code2,
  },
  {
    num: "05",
    title: "Showcase",
    desc: "Present your work, document your learning and continue developing your ideas.",
    icon: Presentation,
  },
];

const FAQS = [
  {
    q: "Do I need prior programming knowledge?",
    a: "Not necessarily. Requirements depend on the programme. Some learning experiences begin with fundamentals, while advanced programmes may require prior technical knowledge.",
  },
  {
    q: "Who can participate?",
    a: "Students, aspiring developers, designers and technology enthusiasts can explore the programmes based on their eligibility and requirements.",
  },
  {
    q: "Are the programmes theoretical or practical?",
    a: "Our approach combines conceptual understanding, demonstrations, guided experimentation and practical activities.",
  },
  {
    q: "Will I work on projects?",
    a: "Project activities are included depending on the programme structure and duration.",
  },
  {
    q: "Do you provide internships?",
    a: "Selected learners may be considered for available internship and project opportunities within the DeCo ecosystem.",
  },
  {
    q: "Can our college collaborate with DeCo Originals?",
    a: "Yes. We work with educational institutions to organise customised technical workshops and learning programmes.",
  },
  {
    q: "Are online and offline programmes available?",
    a: "The delivery mode depends on the programme and institutional engagement.",
  },
];

function ProgrammeIcon({ iconKey }: { iconKey: ProgrammeItem["iconKey"] }) {
  switch (iconKey) {
    case "sparkles":
      return <Sparkles size={19} strokeWidth={1.9} />;
    case "palette":
      return <Palette size={19} strokeWidth={1.9} />;
    case "cpu":
      return <Cpu size={19} strokeWidth={1.9} />;
    case "bot":
      return <Bot size={19} strokeWidth={1.9} />;
    case "code":
      return <Code2 size={19} strokeWidth={1.9} />;
    default:
      return <Layers3 size={19} strokeWidth={1.9} />;
  }
}

export function OriginalsEnquiryModal({
  open,
  onClose,
  mode = "learner",
  programme = "",
}: {
  open: boolean;
  onClose: () => void;
  mode?: "learner" | "institution";
  programme?: string;
}) {
  const [activeMode, setActiveMode] = useState<"learner" | "institution">(mode);
  const [name, setName] = useState("");
  const [org, setOrg] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<{
    name: string;
    org: string;
    whatsapp: string;
    mode: "learner" | "institution";
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    setActiveMode(mode);
    setError(null);
    setSubmitted(null);
    setMessage(
      programme
        ? `Interested in DeCo Originals — ${programme}. Please share upcoming schedule and details.`
        : mode === "institution"
        ? "We'd like to collaborate with DeCo Originals on a customised workshop or learning programme."
        : ""
    );
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, mode, programme, onClose]);

  if (!open || typeof document === "undefined") return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim() || !org.trim() || !whatsapp.trim() || !message.trim()) {
      setError("Please fill in all fields before submitting.");
      return;
    }
    const digits = whatsapp.replace(/\D/g, "");
    if (digits.length < 7 || digits.length > 15) {
      setError("Please enter a valid WhatsApp number with country code.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          business: `[Originals · ${
            activeMode === "institution" ? "Institution" : "Learner"
          }] ${org.trim()}`,
          whatsapp: whatsapp.trim(),
          idea: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong. Please try again.");
        setSubmitting(false);
        return;
      }
      setSubmitted({
        name: name.trim(),
        org: org.trim(),
        whatsapp: whatsapp.trim(),
        mode: activeMode,
      });
      setName("");
      setOrg("");
      setWhatsapp("");
      setMessage("");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return createPortal(
    <div
      className="lg-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="orig-enquiry-title"
      onClick={() => !submitting && onClose()}
    >
      <div className="lg-modal-card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="lg-modal-close"
          onClick={() => !submitting && onClose()}
          aria-label="Close modal"
        >
          <X size={16} />
        </button>

        {submitted ? (
          <div className="lg-modal-success">
            <div className="lg-modal-success-icon">
              <CheckCircle2 size={28} />
            </div>
            <span className="lg-modal-eyebrow">
              {submitted.mode === "institution"
                ? "PARTNERSHIP REQUEST RECEIVED"
                : "INTEREST REGISTERED"}
            </span>
            <h3 id="orig-enquiry-title">
              Thanks for reaching out, {submitted.name.split(" ")[0]}.
            </h3>
            <p>
              Our DeCo Originals team will share programme details and next
              steps directly on your WhatsApp.
            </p>
            <div className="lg-modal-summary">
              <div>
                <span>
                  {submitted.mode === "institution" ? "Institution" : "Role / Org"}
                </span>
                <strong>{submitted.org}</strong>
              </div>
              <div>
                <span>WhatsApp</span>
                <strong>{submitted.whatsapp}</strong>
              </div>
            </div>
            <button type="button" onClick={onClose} className="lg-modal-submit">
              Done
            </button>
          </div>
        ) : (
          <>
            <div className="lg-modal-head">
              <span className="lg-modal-eyebrow">
                <CalendarClock size={12} /> DECO ORIGINALS
              </span>
              <h3 id="orig-enquiry-title">
                {activeMode === "institution"
                  ? "Partner With DeCo Originals"
                  : "Register Your Interest"}
              </h3>
              <p>
                {activeMode === "institution"
                  ? "Tell us about your institution and workshop goals. We'll connect on WhatsApp."
                  : "Share the domain or programme you're curious about. We'll send updates to WhatsApp."}
              </p>
            </div>

            <div className="orig-mode-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={activeMode === "learner"}
                className={activeMode === "learner" ? "is-active" : ""}
                onClick={() => setActiveMode("learner")}
              >
                <GraduationCap size={14} /> Learner Enquiry
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeMode === "institution"}
                className={activeMode === "institution" ? "is-active" : ""}
                onClick={() => setActiveMode("institution")}
              >
                <Building2 size={14} /> Workshop / Institution
              </button>
            </div>

            <form className="lg-modal-form" onSubmit={handleSubmit} noValidate>
              <div className="lg-modal-row">
                <div className="lg-field">
                  <label htmlFor="orig-name">Name</label>
                  <input
                    id="orig-name"
                    type="text"
                    placeholder="Your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="lg-field">
                  <label htmlFor="orig-org">
                    {activeMode === "institution"
                      ? "College / Institution"
                      : "College / Background"}
                  </label>
                  <input
                    id="orig-org"
                    type="text"
                    placeholder={
                      activeMode === "institution"
                        ? "Institution name"
                        : "Student, Designer, Dev..."
                    }
                    value={org}
                    onChange={(e) => setOrg(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="lg-field">
                <label htmlFor="orig-wa">WhatsApp Number</label>
                <input
                  id="orig-wa"
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  required
                />
              </div>

              <div className="lg-field">
                <label htmlFor="orig-msg">
                  {activeMode === "institution"
                    ? "Workshop Requirements"
                    : "Programme / Learning Goals"}
                </label>
                <textarea
                  id="orig-msg"
                  rows={3}
                  placeholder={
                    activeMode === "institution"
                      ? "Preferred domain, student count, duration..."
                      : "Which domain or programme excites you most?"
                  }
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                />
              </div>

              <div className="lg-whatsapp-note">
                <MessageCircle size={15} />
                <span>Programme &amp; schedule details will be shared on WhatsApp.</span>
              </div>

              {error && (
                <div className="lg-modal-error" role="alert">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="lg-modal-submit"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <Loader2 size={16} className="lg-spin" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <span>
                      {activeMode === "institution"
                        ? "Submit Partnership Enquiry"
                        : "Register Interest"}
                    </span>
                    <ArrowRight size={15} />
                  </>
                )}
              </button>
            </form>
          </>
        )}
      </div>
    </div>,
    document.body
  );
}

export function OriginalsActionTrigger({
  label,
  mode = "learner",
  variant = "solid",
  icon = "right",
}: {
  label: string;
  mode?: "learner" | "institution";
  variant?: "solid" | "soft" | "dark";
  icon?: "right" | "up-right";
}) {
  const [open, setOpen] = useState(false);

  if (variant === "soft") {
    return (
      <>
        <button
          type="button"
          className="lg-cta-secondary"
          onClick={() => setOpen(true)}
        >
          <span>{label}</span>
          {icon === "up-right" ? <ArrowUpRight size={15} /> : <ArrowRight size={15} />}
        </button>
        <OriginalsEnquiryModal
          open={open}
          onClose={() => setOpen(false)}
          mode={mode}
        />
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        className={`lg-split-btn ${variant === "dark" ? "lg-split-btn-dark" : ""}`}
        onClick={() => setOpen(true)}
      >
        <span className="lg-split-label">{label}</span>
        <span className="lg-split-circle" aria-hidden="true">
          {icon === "up-right" ? <ArrowUpRight size={15} /> : <ArrowRight size={15} />}
        </span>
      </button>
      <OriginalsEnquiryModal
        open={open}
        onClose={() => setOpen(false)}
        mode={mode}
      />
    </>
  );
}

export function DomainsAndProgrammes() {
  const [filter, setFilter] = useState<string>("all");
  const [selected, setSelected] = useState<ProgrammeItem | null>(null);
  const [enquireOpen, setEnquireOpen] = useState(false);
  const [enquireProgramme, setEnquireProgramme] = useState("");

  useEffect(() => {
    if (!selected) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [selected]);

  const filtered =
    filter === "all"
      ? PROGRAMMES
      : PROGRAMMES.filter((p) => p.domain === filter);

  const jumpToDomain = (domainKey: string) => {
    setFilter(domainKey);
    document
      .getElementById("programmes")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const openEnquiry = (title: string) => {
    setSelected(null);
    setEnquireProgramme(title);
    setEnquireOpen(true);
  };

  return (
    <>
      {/* 03. Explore Our Learning Domains */}
      <section className="orig-domains-section" id="domains">
        <div className="lg-container">
          <div className="orig-section-head">
            <span className="lg-light-eyebrow">03 · EXPLORE OUR LEARNING DOMAINS</span>
            <h2>
              Technology has many possibilities.{" "}
              <span className="lg-originals-italic">Find yours.</span>
            </h2>
          </div>

          <div className="orig-domains-grid">
            {DOMAINS.map((domain) => (
              <article key={domain.key} className="orig-domain-card">
                <div className="orig-domain-media">
                  <Image
                    src={domain.image}
                    alt={domain.alt}
                    fill
                    sizes="(max-width: 900px) 100vw, 50vw"
                    className="orig-domain-img"
                  />
                  <span className="lg-pillar-num">{domain.num}</span>
                </div>
                <div className="orig-domain-body">
                  <h3>{domain.title}</h3>
                  <p>{domain.description}</p>
                  <div className="orig-domain-topics-label">Explore</div>
                  <div className="orig-domain-topics">
                    {domain.topics.map((topic) => (
                      <span key={topic}>{topic}</span>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="orig-domain-link"
                    onClick={() => jumpToDomain(domain.key)}
                  >
                    View {domain.title.split(" ")[0]} programmes{" "}
                    <ArrowRight size={13} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 04. Our Programmes (Dark Obsidian Contrast Band) */}
      <section className="lg-services-band orig-programmes-band" id="programmes">
        <div className="lg-services-ambient" aria-hidden="true" />
        <div className="lg-container lg-services-inner">
          <div className="orig-prog-head">
            <span className="lg-dark-eyebrow">04 · OUR PROGRAMMES</span>
            <h2>Learning experiences designed around technology.</h2>
            <p>
              We offer structured learning programmes, technical workshops and
              guided project experiences across different technology domains.
            </p>
          </div>

          <div className="orig-filter-bar" role="tablist" aria-label="Filter programmes by domain">
            {[
              { key: "all", label: "All Programmes" },
              { key: "design", label: "Design & Product" },
              { key: "ml", label: "ML & Data" },
              { key: "ai", label: "Applied AI" },
              { key: "agentic", label: "Agentic AI" },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={filter === tab.key}
                className={filter === tab.key ? "is-active" : ""}
                onClick={() => setFilter(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="orig-prog-grid">
            {filtered.map((prog) => (
              <article
                key={prog.id}
                className="orig-prog-card"
                onClick={() => setSelected(prog)}
              >
                <div className="orig-prog-top">
                  <span className="lg-service-icon" style={{ marginBottom: 0 }}>
                    <ProgrammeIcon iconKey={prog.iconKey} />
                  </span>
                  <span
                    className={`orig-status-badge status-${prog.status
                      .toLowerCase()
                      .replace(/\s+/g, "-")}`}
                  >
                    {prog.status}
                  </span>
                </div>

                <h3>{prog.title}</h3>
                <p>{prog.summary}</p>

                <div className="orig-prog-meta">
                  <span>
                    <GraduationCap size={12} /> {prog.level}
                  </span>
                  <span>
                    <Clock size={12} /> {prog.duration}
                  </span>
                  <span>{prog.mode}</span>
                </div>

                <button
                  type="button"
                  className="orig-prog-cta"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelected(prog);
                  }}
                >
                  View details <ArrowRight size={13} />
                </button>
              </article>
            ))}
          </div>

          <div className="orig-prog-footer-cta">
            <button
              type="button"
              className="lg-split-btn lg-split-btn-dark"
              onClick={() => {
                setFilter("all");
                setEnquireProgramme("");
                setEnquireOpen(true);
              }}
            >
              <span className="lg-split-label">Register Interest</span>
              <span className="lg-split-circle" aria-hidden="true">
                <ArrowRight size={15} />
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Programme Detail Modal (Light Apple Liquid Glass) */}
      {selected &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="lg-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="orig-prog-detail-title"
            onClick={() => setSelected(null)}
          >
            <div
              className="lg-detail-panel"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="lg-detail-close"
                onClick={() => setSelected(null)}
                aria-label="Close programme details"
              >
                <X size={16} />
              </button>

              <div className="lg-detail-top">
                <div className="lg-detail-icon">
                  <ProgrammeIcon iconKey={selected.iconKey} />
                </div>
                <div>
                  <span className="lg-detail-eyebrow">
                    {selected.status.toUpperCase()} · {selected.mode.toUpperCase()}
                  </span>
                  <h3 id="orig-prog-detail-title">{selected.title}</h3>
                  <span className="lg-detail-sub">
                    {selected.level} · {selected.duration}
                  </span>
                </div>
              </div>

              <p className="lg-detail-overview">{selected.overview}</p>

              <div className="lg-detail-section">
                <span className="lg-detail-label">Key focus areas</span>
                <ul>
                  {selected.highlights.map((item) => (
                    <li key={item}>
                      <CheckCircle2 size={15} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg-detail-actions">
                <button
                  type="button"
                  className="lg-detail-primary"
                  onClick={() => openEnquiry(selected.title)}
                >
                  <span>Register interest for this programme</span>
                  <ArrowRight size={15} />
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      <OriginalsEnquiryModal
        open={enquireOpen}
        onClose={() => setEnquireOpen(false)}
        mode="learner"
        programme={enquireProgramme}
      />
    </>
  );
}

export function OriginalsProcess() {
  const [hovered, setHovered] = useState(false);
  const [active, setActive] = useState("03");

  return (
    <div
      className={`orig-process ${hovered ? "is-hovered" : ""}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="orig-process-track" aria-hidden="true">
        <div className="orig-process-beam" />
      </div>

      <ol className="orig-process-grid">
        {HOW_STEPS.map(({ num, title, desc, icon: Icon }) => {
          const isActive = active === num;
          return (
            <li
              key={num}
              className={`orig-process-step ${isActive ? "is-active" : ""}`}
              onMouseEnter={() => setActive(num)}
              onFocus={() => setActive(num)}
            >
              <div className="orig-step-orb">
                <Icon size={20} strokeWidth={1.9} />
                <span>{num}</span>
              </div>
              <h4>{title}</h4>
              <p>{desc}</p>
            </li>
          );
        })}
      </ol>

      <div className="orig-process-foot">
        <Rocket size={15} />
        <span>
          We believe the learning process should not end when a session
          concludes. It should create the foundation for what learners build
          next.
        </span>
      </div>
    </div>
  );
}

export function OriginalsFAQ() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="orig-faq-list">
      {FAQS.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div
            key={item.q}
            className={`orig-faq-item ${isOpen ? "is-open" : ""}`}
          >
            <button
              type="button"
              className="orig-faq-trigger"
              aria-expanded={isOpen}
              onClick={() => setOpenIdx(isOpen ? null : idx)}
            >
              <span>{item.q}</span>
              <ChevronDown size={18} className="orig-faq-chevron" />
            </button>
            {isOpen && (
              <div className="orig-faq-answer">
                <p>{item.a}</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
