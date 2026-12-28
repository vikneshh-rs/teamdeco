"use client";

import React from "react";
import { Download, ExternalLink, FileText, GraduationCap } from "lucide-react";
import type { InternshipApplication } from "@/lib/internship-store";
import { downloadInternshipPDF } from "@/lib/internship-pdf";

export function DashboardInternships({
  applications,
}: {
  applications: InternshipApplication[];
}) {
  return (
    <section
      id="internships"
      className="panel glass"
      style={{ padding: "30px", marginTop: "36px" }}
    >
      <div
        className="panel-head"
        style={{ marginBottom: "20px", flexWrap: "wrap", gap: "12px" }}
      >
        <div>
          <small>DECO × AIC-PECF INTERNSHIPS</small>
          <h2 style={{ font: "800 24px Manrope, sans-serif" }}>
            Internship Applications ({applications.length})
          </h2>
        </div>
        <span className="count-chip">
          <GraduationCap size={13} style={{ display: "inline", marginRight: 5, verticalAlign: -2 }} />
          Exportable as PDF
        </span>
      </div>

      {applications.length === 0 ? (
        <p className="muted" style={{ margin: 0 }}>
          No internship applications submitted yet. Applications sent via{" "}
          <code>/internships</code> will appear here automatically.
        </p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          {applications.map((app) => (
            <details
              key={app.id}
              style={{
                border: "1px solid var(--line)",
                borderRadius: "18px",
                padding: "16px 20px",
                background: "#fff",
              }}
            >
              <summary
                style={{
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: "12px",
                  listStyle: "none",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  {app.photo_data && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={app.photo_data}
                      alt={app.name}
                      style={{
                        width: "44px",
                        height: "52px",
                        borderRadius: "10px",
                        objectFit: "cover",
                        objectPosition: "center top",
                        border: "1px solid var(--line)",
                        flexShrink: 0,
                      }}
                    />
                  )}
                  <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                    <code
                      style={{
                        background: "#f4f5f7",
                        color: "var(--ink)",
                        fontWeight: 800,
                        padding: "3px 7px",
                        borderRadius: "6px",
                        fontSize: "11px",
                        border: "1px solid var(--line)",
                      }}
                    >
                      {app.id}
                    </code>
                    <strong style={{ fontSize: "15px", fontFamily: "Manrope, sans-serif" }}>
                      {app.name}
                    </strong>
                    <span
                      style={{
                        fontSize: "10px",
                        fontWeight: 700,
                        padding: "3px 9px",
                        borderRadius: "999px",
                        color: "#8f2842",
                        background: "#fbe7ee",
                        border: "1px solid #f4cfd9",
                      }}
                    >
                      {app.domain}
                    </span>
                    <span style={{ fontSize: "11px", color: "var(--muted)" }}>
                      {app.duration}
                    </span>
                  </div>
                  <div style={{ fontSize: "11.5px", color: "var(--muted)" }}>
                    {app.college} · {app.degree} · {app.contact}
                  </div>
                </div>
                </div>

                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className="button button-dark"
                    style={{ padding: "8px 14px", fontSize: "11px" }}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      void downloadInternshipPDF(app);
                    }}
                  >
                    <Download size={13} /> Export PDF
                  </button>
                  {app.resume_data && (
                    <a
                      href={app.resume_data}
                      download={app.resume_name || "resume.pdf"}
                      className="button button-soft"
                      style={{ padding: "8px 14px", fontSize: "11px" }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <FileText size={13} /> Resume
                    </a>
                  )}
                </div>
              </summary>

              <div
                style={{
                  marginTop: "16px",
                  paddingTop: "14px",
                  borderTop: "1px solid var(--line)",
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: "12px",
                  fontSize: "12.5px",
                }}
              >
                <div>
                  <span style={{ display: "block", fontSize: "10px", fontWeight: 700, color: "var(--muted)", letterSpacing: "0.08em" }}>
                    AGE / GENDER
                  </span>
                  <strong>{app.age} · {app.gender}</strong>
                </div>
                <div>
                  <span style={{ display: "block", fontSize: "10px", fontWeight: 700, color: "var(--muted)", letterSpacing: "0.08em" }}>
                    SUBMITTED
                  </span>
                  <strong>
                    {new Date(app.created_at).toLocaleString("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </strong>
                </div>
                <div>
                  <span style={{ display: "block", fontSize: "10px", fontWeight: 700, color: "var(--muted)", letterSpacing: "0.08em" }}>
                    LINKEDIN
                  </span>
                  {app.linkedin ? (
                    <a
                      href={app.linkedin.startsWith("http") ? app.linkedin : `https://${app.linkedin}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: "var(--blue)", fontWeight: 600 }}
                    >
                      View profile <ExternalLink size={11} style={{ display: "inline" }} />
                    </a>
                  ) : (
                    <span style={{ color: "var(--muted)" }}>Not provided</span>
                  )}
                </div>
                <div>
                  <span style={{ display: "block", fontSize: "10px", fontWeight: 700, color: "var(--muted)", letterSpacing: "0.08em" }}>
                    GITHUB
                  </span>
                  {app.github ? (
                    <a
                      href={app.github.startsWith("http") ? app.github : `https://${app.github}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: "var(--blue)", fontWeight: 600 }}
                    >
                      View profile <ExternalLink size={11} style={{ display: "inline" }} />
                    </a>
                  ) : (
                    <span style={{ color: "var(--muted)" }}>Not provided</span>
                  )}
                </div>
                <div
                  style={{
                    gridColumn: "1 / -1",
                    padding: "12px 14px",
                    borderRadius: "12px",
                    background: "#fbf3f6",
                    border: "1px solid #f0d7e0",
                  }}
                >
                  <span style={{ display: "block", fontSize: "10px", fontWeight: 700, color: "#a1334e", letterSpacing: "0.08em", marginBottom: "4px" }}>
                    FAVOURITE MOVIE / COMIC CHARACTER &amp; WHY
                  </span>
                  <div style={{ lineHeight: 1.6, color: "var(--ink)" }}>
                    {app.favorite_character}
                  </div>
                </div>
              </div>
            </details>
          ))}
        </div>
      )}
    </section>
  );
}
