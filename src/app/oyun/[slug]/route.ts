import { createClient } from "@/lib/supabase/server";

function plain(status: number, text: string) {
  return new Response(text, {
    status,
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}

function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Özel depolamadaki HTML oyununu, erişim kontrolünden geçirerek sunar.
// Dosya okuma yetkisi veritabanındaki RLS kurallarına bağlıdır: yetkisi olmayan
// kullanıcı için material_content satırı ve depolama dosyası dönmez.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: material } = await supabase
    .from("materials")
    .select("id, title")
    .eq("slug", slug)
    .maybeSingle();
  if (!material) return plain(404, "Bulunamadı.");

  const { data: content } = await supabase
    .from("material_content")
    .select("file_path")
    .eq("material_id", material.id)
    .maybeSingle();
  if (!content?.file_path) return plain(403, "Bu içeriğe erişiminiz yok.");

  const { data: blob, error } = await supabase.storage
    .from("material-files")
    .download(content.file_path);
  if (error || !blob) return plain(404, "Dosya okunamadı.");

  let html = await blob.text();
  if (!/<html[\s>]/i.test(html)) {
    html =
      `<!doctype html><html lang="tr"><head><meta charset="utf-8">` +
      `<meta name="viewport" content="width=device-width,initial-scale=1">` +
      `<title>${esc(material.title)}</title></head>` +
      `<body style="margin:0">${html}</body></html>`;
  }

  return new Response(html, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "private, no-store",
      "x-content-type-options": "nosniff",
      // Oyun kendi izole alanında çalışır: çerezlere erişemez, ağa bağlanamaz.
      "content-security-policy":
        "sandbox allow-scripts allow-popups; default-src 'none'; " +
        "script-src 'unsafe-inline'; style-src 'unsafe-inline'; " +
        "img-src data: https:; media-src data: https:; font-src data: https:",
    },
  });
}
