import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { verifyAdminSession } from "@/lib/auth";
import {
  listInternshipApplications,
  saveInternshipApplication,
  type InternshipApplication,
} from "@/lib/internship-store";

const ALLOWED_DOMAINS = [
  "App Development",
  "Web Development",
  "Machine Learning",
  "Applied AI",
  "IoT",
  "Embedded",
];

const MAX_RESUME_DATA_LENGTH = 6_000_000; // ~4.2 MB binary in base64
const MAX_PHOTO_DATA_LENGTH = 3_200_000; // ~2.2 MB binary in base64

export async function GET() {
  const isAuthenticated = await verifyAdminSession();
  if (!isAuthenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const applications = await listInternshipApplications();
  return NextResponse.json({ applications });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const ageNum = Number(body.age);
    const gender = typeof body.gender === "string" ? body.gender.trim() : "";
    const contact = typeof body.contact === "string" ? body.contact.trim() : "";
    const college = typeof body.college === "string" ? body.college.trim() : "";
    const degree = typeof body.degree === "string" ? body.degree.trim() : "";
    const domain = typeof body.domain === "string" ? body.domain.trim() : "";
    const duration = typeof body.duration === "string" ? body.duration.trim() : "";
    const resumeName = typeof body.resumeName === "string" ? body.resumeName.trim() : "";
    const resumeType = typeof body.resumeType === "string" ? body.resumeType.trim() : "";
    const resumeData = typeof body.resumeData === "string" ? body.resumeData : "";
    const photoName = typeof body.photoName === "string" ? body.photoName.trim() : "";
    const photoType = typeof body.photoType === "string" ? body.photoType.trim() : "";
    const photoData = typeof body.photoData === "string" ? body.photoData : "";
    const linkedin = typeof body.linkedin === "string" ? body.linkedin.trim() : "";
    const github = typeof body.github === "string" ? body.github.trim() : "";
    const favoriteCharacter =
      typeof body.favoriteCharacter === "string" ? body.favoriteCharacter.trim() : "";

    if (!name || !gender || !contact || !college || !degree || !domain || !duration || !favoriteCharacter) {
      return NextResponse.json(
        { error: "Please fill in all required fields." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(ageNum) || ageNum < 15 || ageNum > 70) {
      return NextResponse.json(
        { error: "Please enter a valid age." },
        { status: 400 }
      );
    }

    if (!ALLOWED_DOMAINS.includes(domain)) {
      return NextResponse.json(
        { error: "Please select a valid internship domain." },
        { status: 400 }
      );
    }

    if (!resumeName || !resumeData) {
      return NextResponse.json(
        { error: "Please upload your resume (PDF, DOC, or DOCX)." },
        { status: 400 }
      );
    }

    if (resumeData.length > MAX_RESUME_DATA_LENGTH) {
      return NextResponse.json(
        { error: "Resume file is too large. Please keep it under 4 MB." },
        { status: 400 }
      );
    }

    if (!photoName || !photoData) {
      return NextResponse.json(
        { error: "Please upload your passport-size photo (JPG, PNG, or WebP)." },
        { status: 400 }
      );
    }

    if (!photoData.startsWith("data:image/")) {
      return NextResponse.json(
        { error: "Photo must be a valid image file (JPG, PNG, or WebP)." },
        { status: 400 }
      );
    }

    if (photoData.length > MAX_PHOTO_DATA_LENGTH) {
      return NextResponse.json(
        { error: "Photo file is too large. Please keep it under 2 MB." },
        { status: 400 }
      );
    }

    const id = `INT-${randomBytes(3).toString("hex").toUpperCase()}`;
    const application: InternshipApplication = {
      id,
      name,
      age: Math.round(ageNum),
      gender,
      contact,
      college,
      degree,
      domain,
      duration,
      resume_name: resumeName,
      resume_type: resumeType || "application/pdf",
      resume_data: resumeData,
      photo_name: photoName,
      photo_type: photoType || "image/jpeg",
      photo_data: photoData,
      linkedin: linkedin || undefined,
      github: github || undefined,
      favorite_character: favoriteCharacter,
      created_at: new Date().toISOString(),
    };

    const { savedTo } = await saveInternshipApplication(application);
    return NextResponse.json({
      ok: true,
      savedTo,
      application,
    });
  } catch {
    return NextResponse.json(
      { error: "Could not submit your application. Please try again." },
      { status: 400 }
    );
  }
}
