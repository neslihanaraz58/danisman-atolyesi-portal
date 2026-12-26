import MaterialCard from "@/components/MaterialCard";
import { SITE } from "@/lib/site";
import type { Material } from "@/lib/materials";

export default function CatalogPage({
  title,
  intro,
  materials,
  ownedIds,
  emptyText,
  showStoreButton = false,
}: {
  title: string;
  intro: string;
  materials: Material[];
  ownedIds: Set<string>;
  emptyText: string;
  showStoreButton?: boolean;
}) {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="max-w-3xl text-slate-600">{intro}</p>
        {showStoreButton && (
          <a
            href={SITE.shopierUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
          >
            Mağazaya git ↗
          </a>
        )}
      </div>

      {materials.length === 0 ? (
        <p className="rounded-xl border border-slate-200 bg-white p-6 text-slate-500">
          {emptyText}
        </p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {materials.map((m) => (
            <MaterialCard key={m.id} material={m} owned={ownedIds.has(m.id)} />
          ))}
        </div>
      )}
    </div>
  );
}
