"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Download,
  FileUp,
  Loader2,
  RotateCcw,
} from "lucide-react";
import type { InternshipApplication } from "@/lib/internship-store";
import { downloadInternshipPDF } from "@/lib/internship-pdf";

const DOMAINS = [
  "App Development",
  "Web Development",
  "Machine Learning",
  "Applied AI",
  "IoT",
  "Embedded",
];

const DURATIONS = [
  "1 Month",
  "2 Months",
  "3 Months",
  "6 Months",
  "Custom / Flexible",
];

export function InternshipForm() {
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [contact, setContact] = useState("");
  const [college, setCollege] = useState("");
  const [degree, setDegree] = useState("");
  const [domain, setDomain] = useState("Web Development");
  const [duration, setDuration] = useState("2 Months");
  const [linkedin, setLinkedin] = useState("");
  const [github, setGithub] = useState("");
  const [favoriteCharacter, setFavoriteCharacter] = useState("");

  const [resumeName, setResumeName] = useState("");
  const [resumeType, setResumeType] = useState("");
  const [resumeData, setResumeData] = useState("");

  const [photoName, setPhotoName] = useState("");
  const [photoType, setPhotoType] = useState("");
  const [photoData, setPhotoData] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedApp, setSubmittedApp] =
    useState<InternshipApplication | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) {
      setResumeName("");
      setResumeType("");
      setResumeData("");
      return;
    }

    if (file.size > 4 * 1024 * 1024) {
      setError("Resume must be smaller than 4 MB.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setResumeName(file.name);
      setResumeType(file.type || "application/pdf");
      setResumeData(typeof reader.result === "string" ? reader.result : "");
    };
    reader.onerror = () => {
      setError("Could not read the uploaded resume file. Please try again.");
    };
    reader.readAsDataURL(file);
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) {
      setPhotoName("");
      setPhotoType("");
      setPhotoData("");
      return;
    }

    if (!file.type.startsWith("image/")) {
      setError("Please upload a valid image file (JPG, PNG, or WebP).");
      e.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("Photo must be smaller than 2 MB.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setPhotoName(file.name);
      setPhotoType(file.type || "image/jpeg");
      setPhotoData(typeof reader.result === "string" ? reader.result : "");
    };
    reader.onerror = () => {
      setError("Could not read the uploaded photo. Please try again.");
    };
    reader.readAsDataURL(file);
  };

  const resetForm = () => {
    setName("");
    setAge("");
    setGender("");
    setContact("");
    setCollege("");
    setDegree("");
    setDomain("Web Development");
    setDuration("2 Months");
    setLinkedin("");
    setGithub("");
    setFavoriteCharacter("");
    setResumeName("");
    setResumeType("");
    setResumeData("");
    setPhotoName("");
    setPhotoType("");
    setPhotoData("");
    setError(null);
    setSubmittedApp(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (
      !name.trim() ||
      !age.trim() ||
      !gender ||
      !contact.trim() ||
      !college.trim() ||
      !degree.trim() ||
      !domain ||
      !duration ||
      !favoriteCharacter.trim()
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    if (!resumeData || !resumeName) {
      setError("Please upload your resume (PDF, DOC, or DOCX).");
      return;
    }

    if (!photoData || !photoName) {
      setError("Please upload your passport-size photo (JPG, PNG, or WebP).");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/internships", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          age: Number(age),
          gender,
          contact: contact.trim(),
          college: college.trim(),
          degree: degree.trim(),
          domain,
          duration,
          resumeName,
          resumeType,
          resumeData,
          photoName,
          photoType,
          photoData,
          linkedin: linkedin.trim(),
          github: github.trim(),
          favoriteCharacter: favoriteCharacter.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not submit your application.");
        setSubmitting(false);
        return;
      }

      setSubmittedApp(data.application as InternshipApplication);
    } catch {
      setError("Network error. Please try again in a moment.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedApp) {
    return (
      <div className="int-form-card int-success-card">
        <div className="int-success-icon">
          <CheckCircle2 size={32} />
        </div>
        {submittedApp.photo_data && (
          <div className="int-success-photo-wrap">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={submittedApp.photo_data}
              alt={submittedApp.name}
              className="int-success-photo"
            />
          </div>
        )}
        <span className="lg-light-eyebrow">APPLICATION RECEIVED</span>
        <h2>You&apos;re in the loop, {submittedApp.name.split(" ")[0]}.</h2>
        <p>
          Your internship application has been saved for the{" "}
          <strong>DeCo × AIC-PECF</strong> team to review. Download a PDF copy
          for your records below.
        </p>

        <div className="int-success-summary">
          <div>
            <span>Application ID</span>
            <strong>{submittedApp.id}</strong>
          </div>
          <div>
            <span>Interested Domain</span>
            <strong>{submittedApp.domain}</strong>
          </div>
          <div>
            <span>Duration</span>
            <strong>{submittedApp.duration}</strong>
          </div>
          <div>
            <span>Resume</span>
            <strong>{submittedApp.resume_name}</strong>
          </div>
        </div>

        <div className="int-success-actions">
          <button
            type="button"
            className="lg-split-btn"
            onClick={() => {
              void downloadInternshipPDF(submittedApp);
            }}
          >
            <span className="lg-split-label">
              <Download size={15} style={{ marginRight: 8 }} />
              Download Application PDF
            </span>
            <span className="lg-split-circle" aria-hidden="true">
              <Download size={14} />
            </span>
          </button>

          <button
            type="button"
            className="lg-cta-secondary"
            onClick={resetForm}
          >
            <RotateCcw size={14} /> Submit another
          </button>
        </div>
      </div>
    );
  }

  return (
    <form className="int-form-card" onSubmit={handleSubmit} noValidate>
      <div className="int-form-head">
        <span className="lg-light-eyebrow">INTERNSHIP APPLICATION</span>
        <h2>Tell us about yourself.</h2>
        <p>
          Once submitted, your application goes straight to our dashboard and
          you can export a clean PDF copy immediately.
        </p>
      </div>

      {/* Personal Details */}
      <div className="int-grid-2">
        <div className="int-field">
          <label htmlFor="int-name">Name *</label>
          <input
            id="int-name"
            type="text"
            placeholder="Your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className="int-grid-2-tight">
          <div className="int-field">
            <label htmlFor="int-age">Age *</label>
            <input
              id="int-age"
              type="number"
              min={15}
              max={70}
              placeholder="e.g. 20"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              required
            />
          </div>

          <div className="int-field">
            <label htmlFor="int-gender">Gender *</label>
            <select
              id="int-gender"
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              required
            >
              <option value="">Select</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Non-binary">Non-binary</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
          </div>
        </div>
      </div>

      <div className="int-grid-2">
        <div className="int-field">
          <label htmlFor="int-contact">Contact (Phone / WhatsApp) *</label>
          <input
            id="int-contact"
            type="tel"
            placeholder="+91 98765 43210"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            required
          />
        </div>

        <div className="int-field">
          <label htmlFor="int-college">College *</label>
          <input
            id="int-college"
            type="text"
            placeholder="College / University name"
            value={college}
            onChange={(e) => setCollege(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="int-grid-2">
        <div className="int-field">
          <label htmlFor="int-degree">Degree *</label>
          <input
            id="int-degree"
            type="text"
            placeholder="e.g. B.Tech CSE, MCA, B.Sc AI"
            value={degree}
            onChange={(e) => setDegree(e.target.value)}
            required
          />
        </div>

        <div className="int-field">
          <label htmlFor="int-duration">Duration of the Internship *</label>
          <select
            id="int-duration"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            required
          >
            {DURATIONS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Interested Domain Selector */}
      <div className="int-field">
        <label>Interested Domain *</label>
        <div className="int-domain-pills" role="radiogroup" aria-label="Interested domain">
          {DOMAINS.map((d) => (
            <button
              key={d}
              type="button"
              role="radio"
              aria-checked={domain === d}
              className={domain === d ? "is-active" : ""}
              onClick={() => setDomain(d)}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Photo & Resume Uploads */}
      <div className="int-grid-2">
        <div className="int-field">
          <label htmlFor="int-photo">Your Photo * (JPG, PNG, WebP · max 2 MB)</label>
          <label className="int-upload-box int-photo-upload-box" htmlFor="int-photo">
            {photoData ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={photoData}
                alt="Applicant preview"
                className="int-photo-preview"
              />
            ) : (
              <span className="int-photo-placeholder" aria-hidden="true">
                <Camera size={18} />
              </span>
            )}
            <div>
              <strong>
                {photoName ? photoName : "Click to upload your photo"}
              </strong>
              <span>
                {photoName
                  ? "Shown in top-right of PDF · Click to replace"
                  : "Clear front-facing photo (JPG, PNG, WebP)"}
              </span>
            </div>
            <input
              id="int-photo"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePhotoChange}
              hidden
            />
          </label>
        </div>

        <div className="int-field">
          <label htmlFor="int-resume">Resume * (PDF, DOC, DOCX · max 4 MB)</label>
          <label className="int-upload-box" htmlFor="int-resume">
            <FileUp size={18} />
            <div>
              <strong>
                {resumeName ? resumeName : "Click to upload your resume"}
              </strong>
              <span>
                {resumeName
                  ? "Ready to submit · Click to replace"
                  : "PDF, DOC, or DOCX up to 4 MB"}
              </span>
            </div>
            <input
              id="int-resume"
              type="file"
              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={handleFileChange}
              hidden
            />
          </label>
        </div>
      </div>

      {/* Optional Profiles */}
      <div className="int-grid-2">
        <div className="int-field">
          <label htmlFor="int-linkedin">
            LinkedIn Profile <span className="int-opt">(Optional)</span>
          </label>
          <input
            id="int-linkedin"
            type="url"
            placeholder="https://linkedin.com/in/your-handle"
            value={linkedin}
            onChange={(e) => setLinkedin(e.target.value)}
          />
        </div>

        <div className="int-field">
          <label htmlFor="int-github">
            GitHub Profile <span className="int-opt">(Optional)</span>
          </label>
          <input
            id="int-github"
            type="url"
            placeholder="https://github.com/your-handle"
            value={github}
            onChange={(e) => setGithub(e.target.value)}
          />
        </div>
      </div>

      {/* Fun Question */}
      <div className="int-field">
        <label htmlFor="int-char">
          Your Favourite Movie / Comic Character and why? *
        </label>
        <textarea
          id="int-char"
          rows={3}
          placeholder="Tell us who inspires you — and why they stick with you..."
          value={favoriteCharacter}
          onChange={(e) => setFavoriteCharacter(e.target.value)}
          required
        />
      </div>

      {error && (
        <div className="int-error" role="alert">
          {error}
        </div>
      )}

      <div className="int-submit-row">
        <button
          type="submit"
          className="int-submit-btn"
          disabled={submitting}
        >
          {submitting ? (
            <>
              <Loader2 size={16} className="lg-spin" />
              <span>Submitting Application...</span>
            </>
          ) : (
            <>
              <span>Submit Application</span>
              <ArrowRight size={15} />
            </>
          )}
        </button>
        <span className="int-submit-note">
          You&apos;ll be able to download your application as a PDF right after
          submitting.
        </span>
      </div>
    </form>
  );
}
