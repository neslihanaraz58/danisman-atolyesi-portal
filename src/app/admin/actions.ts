"use server";

import { redirect } from "next/navigation";
import { getAdminContext } from "@/lib/admin";

function back(path: string, kind: "ok" | "error", message: string): never {
  const sep = path.includes("?") ? "&" : "?";
  redirect(`${path}${sep}${kind}=${encodeURIComponent(message)}`);
}

async function adminClient() {
  const ctx = await getAdminContext();
  if (!ctx.isAdmin) redirect("/admin");
  return ctx.supabase;
}

function str(fd: FormData, key: string): string {
  return String(fd.get(key) ?? "").trim();
}

function slugify(input: string): string {
  const map: Record<string, string> = {
    ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i", û: "u",
  };
  return input
    .toLocaleLowerCase("tr-TR")
    .replace(/[çğıöşüâîû]/g, (ch) => map[ch] ?? ch)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

// Bitiş tarihini (YYYY-MM-DD) o günün sonu (Türkiye saati) olarak çevirir.
function endOfDay(date: string): string | null {
  if (!date) return null;
  const d = new Date(`${date}T23:59:59+03:00`);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

// ---------- Materyaller ----------

export async function saveMaterial(formData: FormData) {
  const supabase = await adminClient();
  const id = str(formData, "id");
  const editPath = id ? `/admin/materials/${id}` : "/admin/materials/new";

  const title = str(formData, "title");
  if (!title) back(editPath, "error", "Başlık zorunludur.");

  const slug = slugify(str(formData, "slug") || title);
  if (!slug) back(editPath, "error", "Başlıktan geçerli bir sayfa adresi üretilemedi.");

  let embed = str(formData, "embed_url");
  // Kullanıcı iframe kodunun tamamını yapıştırdıysa src adresini ayıkla.
  const iframeSrc = embed.match(/src=["']([^"']+)["']/i);
  if (iframeSrc) embed = iframeSrc[1];
  if (embed && !/^https:\/\//i.test(embed)) {
    back(editPath, "error", "Embed adresi https:// ile başlamalıdır.");
  }

  const shopier = str(formData, "shopier_url");
  if (shopier && !/^https?:\/\//i.test(shopier)) {
    back(editPath, "error", "Shopier bağlantısı https:// ile başlamalıdır.");
  }

  const filePath = str(formData, "file_path");
  if (filePath && !/^[A-Za-z0-9-]+\.html?$/.test(filePath)) {
    back(editPath, "error", "Oyun dosyası adı geçersiz. Dosyayı yeniden yükleyin.");
  }

  const row = {
    title,
    slug,
    description: str(formData, "description") || null,
    category: str(formData, "category") || null,
    visibility: str(formData, "visibility") === "public" ? "public" : "private",
    is_published: formData.get("is_published") === "on",
    cover_path: str(formData, "cover_path") || null,
    shopier_url: shopier || null,
    sort_order: Number.parseInt(str(formData, "sort_order"), 10) || 0,
  };

  let materialId = id;
  if (id) {
    const { error } = await supabase.from("materials").update(row).eq("id", id);
    if (error) {
      back(
        editPath,
        "error",
        error.code === "23505"
          ? "Bu sayfa adresi başka bir materyalde kullanılıyor. Adresi değiştirin."
          : `Kaydedilemedi: ${error.message}`
      );
    }
  } else {
    const { data, error } = await supabase
      .from("materials")
      .insert(row)
      .select("id")
      .single();
    if (error || !data) {
      back(
        editPath,
        "error",
        error?.code === "23505"
          ? "Bu sayfa adresi başka bir materyalde kullanılıyor. Adresi değiştirin."
          : `Kaydedilemedi: ${error?.message ?? "bilinmeyen hata"}`
      );
    }
    materialId = data!.id;
  }

  const { error: contentError } = await supabase
    .from("material_content")
    .upsert(
      { material_id: materialId, embed_url: embed || null, file_path: filePath || null },
      { onConflict: "material_id" }
    );
  if (contentError) {
    back("/admin", "error", `Materyal kaydedildi ama içerik kaydedilemedi: ${contentError.message}`);
  }

  back("/admin", "ok", `"${title}" kaydedildi.`);
}

export async function deleteMaterial(formData: FormData) {
  const supabase = await adminClient();
  const id = str(formData, "id");
  const { error } = await supabase.from("materials").delete().eq("id", id);
  if (error) back("/admin", "error", `Silinemedi: ${error.message}`);
  back("/admin", "ok", "Materyal silindi.");
}

// ---------- Erişim tanımları ----------

export async function addAccess(formData: FormData) {
  const supabase = await adminClient();
  const path = "/admin/access";

  const emails = Array.from(
    new Set(
      str(formData, "emails")
        .toLowerCase()
        .split(/[\s,;]+/)
        .filter(Boolean)
    )
  );
  const materialIds = formData.getAll("material_id").map(String).filter(Boolean);

  if (emails.length === 0) back(path, "error", "En az bir e-posta adresi yazın.");
  const invalid = emails.filter((e) => !EMAIL_RE.test(e));
  if (invalid.length > 0) {
    back(path, "error", `Geçersiz e-posta: ${invalid.slice(0, 3).join(", ")}`);
  }
  if (materialIds.length === 0) back(path, "error", "En az bir materyal seçin.");
  if (emails.length * materialIds.length > 500) {
    back(path, "error", "Tek seferde en fazla 500 tanım eklenebilir.");
  }

  const expiresAt = endOfDay(str(formData, "expires_at"));
  const note = str(formData, "note") || null;

  const rows = emails.flatMap((email) =>
    materialIds.map((material_id) => ({
      email,
      material_id,
      expires_at: expiresAt,
      note,
    }))
  );

  const { error } = await supabase
    .from("user_access")
    .upsert(rows, { onConflict: "email,material_id" });
  if (error) back(path, "error", `Eklenemedi: ${error.message}`);

  back(path, "ok", `${rows.length} erişim tanımı kaydedildi.`);
}

export async function deleteAccess(formData: FormData) {
  const supabase = await adminClient();
  const { error } = await supabase
    .from("user_access")
    .delete()
    .eq("id", str(formData, "id"));
  if (error) back("/admin/access", "error", `Silinemedi: ${error.message}`);
  back("/admin/access", "ok", "Erişim tanımı silindi.");
}

// ---------- Abonelikler ----------

export async function addSubscription(formData: FormData) {
  const supabase = await adminClient();
  const path = "/admin/access";

  const email = str(formData, "email").toLowerCase();
  if (!EMAIL_RE.test(email)) back(path, "error", "Geçerli bir e-posta adresi yazın.");
  const expiresAt = endOfDay(str(formData, "expires_at"));
  if (!expiresAt) back(path, "error", "Abonelik için bitiş tarihi zorunludur.");

  const { error } = await supabase.from("subscriptions").insert({
    email,
    expires_at: expiresAt,
    note: str(formData, "note") || null,
  });
  if (error) back(path, "error", `Eklenemedi: ${error.message}`);
  back(path, "ok", "Abonelik eklendi.");
}

export async function deleteSubscription(formData: FormData) {
  const supabase = await adminClient();
  const { error } = await supabase
    .from("subscriptions")
    .delete()
    .eq("id", str(formData, "id"));
  if (error) back("/admin/access", "error", `Silinemedi: ${error.message}`);
  back("/admin/access", "ok", "Abonelik silindi.");
}
