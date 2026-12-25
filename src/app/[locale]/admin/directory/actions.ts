"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getStaffRole } from "@/lib/data/staff";
import { AUDIENCES, CATEGORIES, TAGS } from "@/lib/directory";

export type SaveResult = { ok: true; id: string } | { ok: false; error: string };

const STATUSES = ["draft", "published", "hidden"] as const;

const text = (f: FormData, k: string, max: number) => {
  const v = String(f.get(k) ?? "").trim();
  return v ? v.slice(0, max) : null;
};
const num = (f: FormData, k: string) => {
  const v = String(f.get(k) ?? "").trim();
  if (!v) return null;
  const n = Number(v);
  return Number.isInteger(n) && n >= 0 && n <= 99 ? n : NaN;
};
const httpsOrNull = (v: string | null) => (v && !/^https:\/\//.test(v) ? "bad" : v);

/** A web-address name from the English name: "Stars Academy" → "stars-academy". */
function slugify(name: string) {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || `listing-${Date.now().toString(36)}`
  );
}

/** Add (no id) or edit (with id) a listing. Only admin + moderators — the database checks this too. */
export async function saveListing(formData: FormData): Promise<SaveResult> {
  if (!(await getStaffRole())) return { ok: false, error: "notAllowed" };

  const id = text(formData, "id", 64);
  const category = String(formData.get("category"));
  const status = String(formData.get("status"));
  const nameAr = text(formData, "name_ar", 120);
  const nameEn = text(formData, "name_en", 120);
  if (!nameAr || nameAr.length < 2 || !nameEn || nameEn.length < 2) return { ok: false, error: "errName" };
  if (!(CATEGORIES as readonly string[]).includes(category)) return { ok: false, error: "errCategory" };
  if (!(STATUSES as readonly string[]).includes(status)) return { ok: false, error: "errCategory" };

  const minAge = num(formData, "min_age");
  const maxAge = num(formData, "max_age");
  if (Number.isNaN(minAge) || Number.isNaN(maxAge) || (minAge != null && maxAge != null && minAge > maxAge))
    return { ok: false, error: "errAge" };

  const whatsapp = text(formData, "whatsapp", 20)?.replace(/[^0-9]/g, "") || null;
  if (whatsapp && !/^[0-9]{8,15}$/.test(whatsapp)) return { ok: false, error: "errWhatsapp" };
  const phone = text(formData, "phone", 20);
  if (phone && !/^\+?[0-9 ]{7,16}$/.test(phone)) return { ok: false, error: "errPhone" };
  const instagram = text(formData, "instagram", 40)?.replace(/^@/, "") || null;
  if (instagram && !/^[A-Za-z0-9._]{1,30}$/.test(instagram)) return { ok: false, error: "errInstagram" };
  const website = httpsOrNull(text(formData, "website", 300));
  const mapUrl = httpsOrNull(text(formData, "map_url", 500));
  if (website === "bad" || mapUrl === "bad") return { ok: false, error: "errLink" };

  const areaRaw = String(formData.get("area_id") ?? "");
  const row = {
    category,
    status,
    name_ar: nameAr,
    name_en: nameEn,
    description_ar: text(formData, "description_ar", 2000),
    description_en: text(formData, "description_en", 2000),
    sports: formData.getAll("sports").map(String).filter((s) => (TAGS as readonly string[]).includes(s)),
    audiences: formData.getAll("audiences").map(String).filter((s) => (AUDIENCES as readonly string[]).includes(s)),
    min_age: minAge,
    max_age: maxAge,
    area_id: /^[0-9]+$/.test(areaRaw) ? Number(areaRaw) : null,
    address: text(formData, "address", 300),
    map_url: mapUrl,
    phone,
    whatsapp,
    instagram,
    website,
    hours_ar: text(formData, "hours_ar", 300),
    hours_en: text(formData, "hours_en", 300),
    price_note_ar: text(formData, "price_note_ar", 200),
    price_note_en: text(formData, "price_note_en", 200),
    verified: formData.get("verified") === "on",
    featured: formData.get("featured") === "on",
  };

  const supabase = await createClient();
  let result;
  if (id) {
    result = await supabase.from("listings").update(row).eq("id", id).select("id").single();
  } else {
    const { data: auth } = await supabase.auth.getUser();
    const base = slugify(nameEn);
    result = await supabase
      .from("listings")
      .insert({ ...row, slug: base, created_by: auth.user?.id })
      .select("id")
      .single();
    if (result.error?.code === "23505") {
      // that web-address name is taken → add a short random ending
      result = await supabase
        .from("listings")
        .insert({ ...row, slug: `${base}-${Math.random().toString(36).slice(2, 6)}`, created_by: auth.user?.id })
        .select("id")
        .single();
    }
  }
  if (result.error || !result.data) {
    console.error("[admin] save listing:", result.error?.message);
    return { ok: false, error: "errSave" };
  }
  revalidatePath("/[locale]/directory", "page");
  revalidatePath("/[locale]/admin/directory", "page");
  return { ok: true, id: result.data.id };
}

/** Remove a listing for good. */
export async function deleteListing(id: string): Promise<{ ok: boolean }> {
  if (!(await getStaffRole()) || !/^[0-9a-f-]{36}$/.test(id)) return { ok: false };
  const supabase = await createClient();
  const { error, count } = await supabase.from("listings").delete({ count: "exact" }).eq("id", id);
  if (error || !count) {
    console.error("[admin] delete listing:", error?.message ?? "0 rows");
    return { ok: false };
  }
  revalidatePath("/[locale]/directory", "page");
  revalidatePath("/[locale]/admin/directory", "page");
  return { ok: true };
}
