import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { MATERIAL_COLUMNS, type Material } from "@/lib/materials";

export default async function MaterialPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data } = await supabase
    .from("materials")
    .select(MATERIAL_COLUMNS)
    .eq("slug", slug)
    .maybeSingle();

  if (!data) notFound();
  const material = data as Material;

  // RLS: yetkisi olmayan kullanıcı için bu satır dönmez.
  const { data: content } = await supabase
    .from("material_content")
    .select("embed_url, file_path")
    .eq("material_id", material.id)
    .maybeSingle();

  const hasGame = !!content?.file_path;
  const embedUrl =
    content?.embed_url && content.embed_url.startsWith("https://")
      ? content.embed_url
      : null;

  return (
    <div className="space-y-6">
      <Link href="/" className="text-sm text-teal-700 underline">
        ← Ana sayfaya dön
      </Link>
      <h1 className="text-2xl font-bold">{material.title}</h1>
      {material.description && (
        <p className="max-w-3xl text-slate-600">{material.description}</p>
      )}

      {hasGame ? (
        <iframe
          src={`/oyun/${encodeURIComponent(material.slug)}`}
          title={material.title}
          sandbox="allow-scripts allow-popups"
          className="h-[85vh] min-h-[560px] w-full rounded-xl border border-slate-200 bg-white"
        />
      ) : embedUrl ? (
        <div className="aspect-video w-full overflow-hidden rounded-xl border border-slate-200 bg-black">
          <iframe
            src={embedUrl}
            title={material.title}
            className="h-full w-full"
            allow="fullscreen; autoplay; clipboard-write; encrypted-media; picture-in-picture"
            allowFullScreen
            loading="lazy"
          />
        </div>
      ) : content ? (
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <p className="font-medium">Bu materyalin içeriği henüz eklenmemiş.</p>
          <p className="mt-1 text-sm text-slate-600">
            Yönetim ekranından oyun dosyasını veya embed adresini ekleyip kaydedin.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-6">
          <p className="font-medium text-amber-900">
            Bu içeriğe erişiminiz yok.
          </p>
          <p className="mt-1 text-sm text-amber-800">
            Satın aldıysanız, sipariş verdiğiniz e-posta adresiyle giriş
            yaptığınızdan emin olun.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              href={`/login?next=${encodeURIComponent(`/materyal/${material.slug}`)}`}
              className="rounded-md border border-amber-700 px-3 py-1.5 text-sm font-medium text-amber-900 hover:bg-amber-100"
            >
              Giriş yap
            </Link>
            {material.shopier_url && (
              <a
                href={material.shopier_url}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-md bg-teal-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-teal-800"
              >
                Shopier'de satın al
              </a>
            )}
          </div>
        </div>
      )}

      {material.visibility === "public" && material.shopier_url && (hasGame || embedUrl) && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-900">
          <span>Bu bir demo sürümüdür. Tam sürüm için mağazaya göz atabilirsiniz.</span>
          <a
            href={material.shopier_url}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-md bg-teal-700 px-3 py-1.5 font-medium text-white hover:bg-teal-800"
          >
            Tam sürümü Shopier'de gör ↗
          </a>
        </div>
      )}
    </div>
  );
}
