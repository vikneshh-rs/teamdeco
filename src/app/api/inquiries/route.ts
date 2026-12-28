import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { saveInquiry } from "@/lib/inquiries-store";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const business = typeof body.business === "string" ? body.business.trim() : "";
    const whatsapp = typeof body.whatsapp === "string" ? body.whatsapp.trim() : "";
    const idea = typeof body.idea === "string" ? body.idea.trim() : "";

    if (!name || !business || !whatsapp || !idea) {
      return NextResponse.json(
        { error: "Please fill in your name, business, WhatsApp number, and idea." },
        { status: 400 }
      );
    }

    const digits = whatsapp.replace(/\D/g, "");
    if (digits.length < 7 || digits.length > 15) {
      return NextResponse.json(
        { error: "Please enter a valid WhatsApp number with country code." },
        { status: 400 }
      );
    }

    const saved = await saveInquiry({
      id: `INQ-${randomBytes(3).toString("hex").toUpperCase()}`,
      name,
      business,
      whatsapp,
      idea,
      created_at: new Date().toISOString(),
    });

    return NextResponse.json({
      ok: true,
      saved,
      whatsapp,
      name,
    });
  } catch {
    return NextResponse.json(
      { error: "Could not process your request. Please try again." },
      { status: 400 }
    );
  }
}
