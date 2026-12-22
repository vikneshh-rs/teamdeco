"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  Loader2,
  MessageCircle,
  X,
} from "lucide-react";

interface FormState {
  name: string;
  business: string;
  whatsapp: string;
  idea: string;
}

const INITIAL_FORM: FormState = {
  name: "",
  business: "",
  whatsapp: "",
  idea: "",
};

export function ConsultationModal({
  open,
  onClose,
  initialIdea = "",
}: {
  open: boolean;
  onClose: () => void;
  initialIdea?: string;
}) {
  const [form, setForm] = useState<FormState>({
    ...INITIAL_FORM,
    idea: initialIdea,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<{
    name: string;
    business: string;
    whatsapp: string;
  } | null>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setSubmitted(null);
    setForm((prev) => ({
      ...INITIAL_FORM,
      idea: initialIdea || prev.idea,
    }));

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const timer = window.setTimeout(() => {
      nameInputRef.current?.focus();
    }, 60);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, initialIdea, onClose]);

  const handleClose = () => {
    if (submitting) return;
    onClose();
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmed = {
      name: form.name.trim(),
      business: form.business.trim(),
      whatsapp: form.whatsapp.trim(),
      idea: form.idea.trim(),
    };

    if (!trimmed.name || !trimmed.business || !trimmed.whatsapp || !trimmed.idea) {
      setError("Please fill in your name, business, WhatsApp number, and idea.");
      return;
    }

    const digits = trimmed.whatsapp.replace(/\D/g, "");
    if (digits.length < 7 || digits.length > 15) {
      setError("Please enter a valid WhatsApp number with country code.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(trimmed),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong. Please try again.");
        setSubmitting(false);
        return;
      }

      setSubmitted({
        name: trimmed.name,
        business: trimmed.business,
        whatsapp: trimmed.whatsapp,
      });
      setForm(INITIAL_FORM);
    } catch {
      setError("Network error. Please try again in a moment.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="lg-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="discuss-modal-title"
      onClick={handleClose}
    >
      <div className="lg-modal-card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="lg-modal-close"
          onClick={handleClose}
          aria-label="Close modal"
        >
          <X size={16} />
        </button>

        {submitted ? (
          <div className="lg-modal-success">
            <div className="lg-modal-success-icon">
              <CheckCircle2 size={28} />
            </div>
            <span className="lg-modal-eyebrow">CALL REQUEST RECEIVED</span>
            <h3 id="discuss-modal-title">
              We&apos;ve got your idea, {submitted.name.split(" ")[0]}.
            </h3>
            <p>
              Your appointment scheduling link will be sent to your WhatsApp
              shortly so you can pick a time with our expert.
            </p>

            <div className="lg-modal-summary">
              <div>
                <span>Business</span>
                <strong>{submitted.business}</strong>
              </div>
              <div>
                <span>WhatsApp</span>
                <strong>{submitted.whatsapp}</strong>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="lg-modal-submit"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <div className="lg-modal-head">
              <span className="lg-modal-eyebrow">
                <CalendarClock size={12} /> EXPERT CONSULTATION
              </span>
              <h3 id="discuss-modal-title">Schedule a call with Expert</h3>
              <p>
                Tell us a bit about your business and idea. We&apos;ll send your
                appointment scheduling link directly to WhatsApp.
              </p>
            </div>

            <form className="lg-modal-form" onSubmit={handleSubmit} noValidate>
              <div className="lg-modal-row">
                <div className="lg-field">
                  <label htmlFor="inquiry-name">Name</label>
                  <input
                    ref={nameInputRef}
                    id="inquiry-name"
                    name="name"
                    type="text"
                    placeholder="Your full name"
                    autoComplete="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="lg-field">
                  <label htmlFor="inquiry-business">Business</label>
                  <input
                    id="inquiry-business"
                    name="business"
                    type="text"
                    placeholder="Company or brand name"
                    autoComplete="organization"
                    value={form.business}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="lg-field">
                <label htmlFor="inquiry-whatsapp">WhatsApp Number</label>
                <input
                  id="inquiry-whatsapp"
                  name="whatsapp"
                  type="tel"
                  placeholder="+91 98765 43210"
                  autoComplete="tel"
                  value={form.whatsapp}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="lg-field">
                <label htmlFor="inquiry-idea">Your Idea</label>
                <textarea
                  id="inquiry-idea"
                  name="idea"
                  rows={3}
                  placeholder="Briefly describe what you'd like to build or the problem you want to solve..."
                  value={form.idea}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="lg-whatsapp-note">
                <MessageCircle size={15} />
                <span>
                  Appointment scheduling link will be sent to your WhatsApp.
                </span>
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
                    <span>Scheduling...</span>
                  </>
                ) : (
                  <>
                    <span>Schedule a call with Expert</span>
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

export function DiscussIdeaButton({
  label = "Discuss your idea",
  variant = "dark",
  icon = "right",
}: {
  label?: string;
  variant?: "dark" | "solid";
  icon?: "right" | "up-right";
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`lg-split-btn ${variant === "dark" ? "lg-split-btn-dark" : ""}`}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <span className="lg-split-label">{label}</span>
        <span className="lg-split-circle" aria-hidden="true">
          {icon === "up-right" ? (
            <ArrowUpRight size={15} />
          ) : (
            <ArrowRight size={15} />
          )}
        </span>
      </button>

      <ConsultationModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
