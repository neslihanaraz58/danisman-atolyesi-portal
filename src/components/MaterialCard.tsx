import Link from "next/link";
import { coverUrl, type Material } from "@/lib/materials";

export default function MaterialCard({
  material,
  owned = false,
}: {
  material: Material;
  owned?: boolean;
}) {
  const cover = coverUrl(material.cover_path);
  const isPublic = material.visibility === "public";
  // Herkese açık + Shopier bağlantısı varsa: demo (tam sürümü satışta).
  // Herkese açık + bağlantı yoksa: tamamen ücretsiz.
  const isDemo = isPublic && !!material.shopier_url;

  const badge = isPublic
    ? isDemo
      ? { text: "Demo", className: "bg-sky-100 text-sky-800" }
      : { text: "Ücretsiz", className: "bg-emerald-100 text-emerald-800" }
    : { text: "Üyelere özel", className: "bg-amber-100 text-amber-800" };

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="aspect-video bg-slate-100">
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cover} alt={material.title} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-400">
            Kapak yok
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center gap-2 text-xs">
          {material.category && (
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-600">
              {material.category}
            </span>
          )}
          <span className={`rounded-full px-2 py-0.5 ${badge.className}`}>{badge.text}</span>
        </div>
        <h3 className="font-semibold">{material.title}</h3>
        {material.description && (
          <p className="line-clamp-3 text-sm text-slate-600">{material.description}</p>
        )}
        <div className="mt-auto flex flex-wrap gap-2 pt-2">
          {(isPublic || owned) && (
            <Link
              href={`/materyal/${material.slug}`}
              className="rounded-md bg-teal-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-teal-800"
            >
              {isPublic ? (isDemo ? "Demoyu dene" : "Aç") : "Materyale git"}
            </Link>
          )}
          {isDemo && (
            <a
              href={material.shopier_url!}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-50"
            >
              Tam sürüm ↗
            </a>
          )}
          {!isPublic && !owned && material.shopier_url && (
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
    </article>
  );
}
