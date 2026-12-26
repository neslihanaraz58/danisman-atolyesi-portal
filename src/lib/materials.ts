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

// Yayındaki materyalleri kategori ve erişim türüne göre listeler.
export type CatalogOpts = {
  category?: string;
  visibility?: "public" | "private";
  limit?: number;
};

export async function listMaterials(
  supabase: SupabaseClient,
  opts: CatalogOpts = {}
): Promise<Material[]> {
  let query = supabase
    .from("materials")
    .select(MATERIAL_COLUMNS)
    .eq("is_published", true);
  if (opts.category) query = query.eq("category", opts.category);
  if (opts.visibility) query = query.eq("visibility", opts.visibility);
  query = query
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  if (opts.limit) query = query.limit(opts.limit);
  const { data } = await query;
  return (data ?? []) as Material[];
}

// Liste sayfaları için: materyaller + giriş yapan kullanıcının sahip olduğu kimlikler.
export async function loadCatalog(
  supabase: SupabaseClient,
  opts: CatalogOpts = {}
) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const materials = await listMaterials(supabase, opts);
  const ownedIds = new Set<string>();
  if (user) {
    for (const m of await getOwnedMaterials(supabase)) ownedIds.add(m.id);
  }
  return { materials, ownedIds };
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
