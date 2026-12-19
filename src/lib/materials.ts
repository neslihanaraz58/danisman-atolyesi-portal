import type { SupabaseClient } from "@supabase/supabase-js";

export type Material = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  category: string | null;
  visibility: "public" | "private";
  cover_path: string | null;
  shopier_url: string | null;
};

export const MATERIAL_COLUMNS =
  "id, slug, title, description, category, visibility, cover_path, shopier_url";

export function coverUrl(path: string | null): string | null {
  if (!path) return null;
  const safePath = path.split("/").map(encodeURIComponent).join("/");
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/material-covers/${safePath}`;
}

// Giriş yapan kullanıcının erişebildiği özel materyaller:
// süresi dolmamış user_access kayıtları + aktif abonelik varsa tüm özel arşiv.
// Satırları RLS zaten kullanıcıya göre süzer.
export async function getOwnedMaterials(
  supabase: SupabaseClient
): Promise<Material[]> {
  const now = new Date();
  const nowIso = now.toISOString();

  const [grantsRes, subsRes] = await Promise.all([
    supabase
      .from("user_access")
      .select(`expires_at, materials(${MATERIAL_COLUMNS})`),
    supabase
      .from("subscriptions")
      .select("id")
      .lte("starts_at", nowIso)
      .gt("expires_at", nowIso)
      .limit(1),
  ]);

  const byId = new Map<string, Material>();

  for (const grant of grantsRes.data ?? []) {
    if (grant.expires_at && new Date(grant.expires_at) <= now) continue;
    const m = grant.materials as unknown as Material | null;
    if (m) byId.set(m.id, m);
  }

  if ((subsRes.data ?? []).length > 0) {
    const { data: all } = await supabase
      .from("materials")
      .select(MATERIAL_COLUMNS)
      .eq("visibility", "private")
      .eq("is_published", true);
    for (const m of (all ?? []) as Material[]) byId.set(m.id, m);
  }

  return [...byId.values()].sort((a, b) => a.title.localeCompare(b.title, "tr"));
}
