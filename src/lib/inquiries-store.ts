import { promises as fs } from "fs";
import path from "path";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export interface InquiryRecord {
  id: string;
  name: string;
  business: string;
  whatsapp: string;
  idea: string;
  created_at: string;
}

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "inquiries.json");

function isSupabaseConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

async function readLocalInquiries(): Promise<InquiryRecord[]> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveInquiry(record: InquiryRecord): Promise<boolean> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      if (supabase) {
        const { error } = await supabase.from("inquiries").insert({
          name: record.name,
          business: record.business,
          whatsapp: record.whatsapp,
          idea: record.idea,
        });
        if (!error) return true;
        console.warn("Supabase inquiries insert warning:", error.message);
      }
    } catch (err) {
      console.warn("Supabase inquiry fallback to local:", err);
    }
  }

  const existing = await readLocalInquiries();
  existing.unshift(record);
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(existing.slice(0, 500), null, 2), "utf8");
  return true;
}

export async function listInquiries(): Promise<InquiryRecord[]> {
  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    (process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  ) {
    try {
      const supabase = createAdminClient() || (await createClient());
      if (supabase) {
        const { data, error } = await supabase
          .from("inquiries")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(200);
        if (!error && data) return data as InquiryRecord[];
      }
    } catch {
      // Fallback locally
    }
  }

  return readLocalInquiries();
}
