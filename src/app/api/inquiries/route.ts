import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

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

    let saved = false;
    try {
      const supabase = await createClient();
      if (supabase) {
        const { error } = await supabase.from("inquiries").insert({
          name,
          business,
          whatsapp,
          idea,
        });
        if (!error) {
          saved = true;
        } else {
          console.warn("Supabase inquiries insert warning:", error.message);
        }
      }
    } catch (err) {
      console.warn("Supabase inquiry storage unavailable:", err);
    }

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
