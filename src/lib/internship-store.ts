import { promises as fs } from "fs";
import path from "path";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export interface InternshipApplication {
  id: string;
  name: string;
  age: number;
  gender: string;
  contact: string;
  college: string;
  degree: string;
  domain: string;
  duration: string;
  resume_name: string;
  resume_type: string;
  resume_data: string; // base64 data URL (<= ~4MB)
  photo_name?: string;
  photo_type?: string;
  photo_data?: string; // base64 data URL (<= ~2MB)
  linkedin?: string;
  github?: string;
  favorite_character: string;
  created_at: string;
}

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "internship-applications.json");

function isSupabaseConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

async function readLocalApplications(): Promise<InternshipApplication[]> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeLocalApplications(apps: InternshipApplication[]) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(apps, null, 2), "utf8");
}

export async function saveInternshipApplication(
  app: InternshipApplication
): Promise<{ savedTo: "supabase" | "local" }> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      if (supabase) {
        const payload: Record<string, unknown> = {
          id: app.id,
          name: app.name,
          age: app.age,
          gender: app.gender,
          contact: app.contact,
          college: app.college,
          degree: app.degree,
          domain: app.domain,
          duration: app.duration,
          resume_name: app.resume_name,
          resume_type: app.resume_type,
          resume_data: app.resume_data,
          photo_name: app.photo_name || null,
          photo_type: app.photo_type || null,
          photo_data: app.photo_data || null,
          linkedin: app.linkedin || null,
          github: app.github || null,
          favorite_character: app.favorite_character,
          created_at: app.created_at,
        };
        let { error } = await supabase
          .from("internship_applications")
          .insert(payload);
        // Retry without photo columns if the Supabase table hasn't been migrated yet
        if (error && error.message.toLowerCase().includes("photo_")) {
          delete payload.photo_name;
          delete payload.photo_type;
          delete payload.photo_data;
          const retry = await supabase
            .from("internship_applications")
            .insert(payload);
          error = retry.error;
        }
        if (!error) {
          return { savedTo: "supabase" };
        }
        console.warn("Supabase internship insert warning:", error.message);
      }
    } catch (err) {
      console.warn("Supabase internship fallback to local:", err);
    }
  }

  const existing = await readLocalApplications();
  existing.unshift(app);
  await writeLocalApplications(existing);
  return { savedTo: "local" };
}

export async function listInternshipApplications(): Promise<
  InternshipApplication[]
> {
  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    (process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  ) {
    try {
      const supabase = createAdminClient() || (await createClient());
      if (supabase) {
        const { data, error } = await supabase
          .from("internship_applications")
          .select("*")
          .order("created_at", { ascending: false });
        if (!error && data) {
          return data as InternshipApplication[];
        }
      }
    } catch (err) {
      console.warn("Supabase internship list fallback to local:", err);
    }
  }

  return readLocalApplications();
}
