import { jsPDF } from "jspdf";
import type { InternshipApplication } from "@/lib/internship-store";

export function downloadInternshipPDF(app: InternshipApplication) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 46;
  const contentWidth = pageWidth - margin * 2;

  // Branded Burgundy Header Band
  doc.setFillColor(45, 14, 26);
  doc.rect(0, 0, pageWidth, 114, "F");

  doc.setTextColor(244, 180, 198);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("DECO  x  AIC-PECF  ·  INTERNSHIP APPLICATION", margin, 40);

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text(app.name || "Internship Applicant", margin, 72);

  doc.setTextColor(238, 222, 228);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  const dateLabel = new Date(app.created_at).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
  doc.text(
    `Application ID: ${app.id}   ·   Submitted: ${dateLabel}`,
    margin,
    94
  );

  let y = 148;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 54) {
      doc.addPage();
      y = 54;
    }
  };

  const addSectionTitle = (title: string) => {
    ensureSpace(34);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(184, 74, 98);
    doc.text(title.toUpperCase(), margin, y);
    y += 8;
    doc.setDrawColor(235, 214, 222);
    doc.setLineWidth(1);
    doc.line(margin, y, pageWidth - margin, y);
    y += 18;
  };

  const addPairRow = (
    labelA: string,
    valA: string,
    labelB: string,
    valB: string
  ) => {
    ensureSpace(44);
    const colW = (contentWidth - 20) / 2;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(120, 114, 126);
    doc.text(labelA, margin, y);
    doc.text(labelB, margin + colW + 20, y);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(20, 18, 21);
    const linesA = doc.splitTextToSize(valA || "—", colW);
    const linesB = doc.splitTextToSize(valB || "—", colW);
    doc.text(linesA, margin, y + 15);
    doc.text(linesB, margin + colW + 20, y + 15);

    const maxLines = Math.max(linesA.length, linesB.length);
    y += 18 + maxLines * 14 + 8;
  };

  const addFullRow = (label: string, value: string, highlight = false) => {
    const lines = doc.splitTextToSize(value || "—", contentWidth - (highlight ? 24 : 0));
    const boxHeight = Math.max(38, lines.length * 15 + 28);
    ensureSpace(boxHeight + 12);

    if (highlight) {
      doc.setFillColor(251, 243, 246);
      doc.setDrawColor(235, 200, 214);
      doc.roundedRect(margin, y - 6, contentWidth, boxHeight, 8, 8, "FD");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(184, 74, 98);
      doc.text(label, margin + 12, y + 10);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10.5);
      doc.setTextColor(28, 24, 30);
      doc.text(lines, margin + 12, y + 26);
      y += boxHeight + 14;
    } else {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(120, 114, 126);
      doc.text(label, margin, y);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);
      doc.setTextColor(20, 18, 21);
      doc.text(lines, margin, y + 15);
      y += 18 + lines.length * 14 + 8;
    }
  };

  addSectionTitle("Applicant Details");
  addPairRow("FULL NAME", app.name, "AGE / GENDER", `${app.age}  ·  ${app.gender}`);
  addPairRow("CONTACT", app.contact, "COLLEGE", app.college);
  addFullRow("DEGREE", app.degree);

  addSectionTitle("Internship Preferences");
  addPairRow("INTERESTED DOMAIN", app.domain, "DURATION", app.duration);
  addFullRow("UPLOADED RESUME", app.resume_name || "Not provided");

  addSectionTitle("Profiles (Optional)");
  addPairRow(
    "LINKEDIN PROFILE",
    app.linkedin || "Not provided",
    "GITHUB PROFILE",
    app.github || "Not provided"
  );

  addSectionTitle("Culture & Personality");
  addFullRow(
    "FAVOURITE MOVIE / COMIC CHARACTER & WHY",
    app.favorite_character,
    true
  );

  // Footer
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(140, 134, 145);
  doc.text(
    "DeCo  ×  Atal Incubation Center – Pondicherry Engineering College Foundation (AIC-PECF)",
    margin,
    pageHeight - 28
  );

  const safeName = (app.name || "Applicant")
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, "_");
  doc.save(`DeCo_Internship_${safeName}.pdf`);
}
