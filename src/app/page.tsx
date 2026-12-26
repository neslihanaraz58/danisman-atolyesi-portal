import Link from "next/link";
import MaterialCard from "@/components/MaterialCard";
import { createClient } from "@/lib/supabase/server";
import { SITE } from "@/lib/site";
import {
  getOwnedMaterials,
  listMaterials,
  type Material,
} from "@/lib/materials";

function Section({
  title,
  href,
  materials,
  ownedIds,
}: {
  title: string;
  href: string;
  materials: Material[];
  ownedIds: Set<string>;
}) {
  // İçeriği olmayan bölüm sayfada hiç görünmez.
  if (materials.length === 0) return null;
  return (
    <section>
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2 className="text-xl font-bold">{title}</h2>
        <Link href={href} className="text-sm font-medium text-teal-700 hover:underline">
          Tümünü gör →
        </Link>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {materials.map((m) => (
          <MaterialCard key={m.id} material={m} owned={ownedIds.has(m.id)} />
        ))}
      </div>
    </section>
  );
}

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [games, videos, materials, owned] = await Promise.all([
    listMaterials(supabase, { category: "Oyun", visibility: "public", limit: 3 }),
    listMaterials(supabase, { category: "Video", limit: 3 }),
    listMaterials(supabase, { visibility: "private", limit: 6 }),
    user ? getOwnedMaterials(supabase) : Promise.resolve([] as Material[]),
  ]);
  const ownedIds = new Set(owned.map((m) => m.id));

  const empty = games.length + videos.length + materials.length === 0;

  return (
    <div className="space-y-12">
      <section className="rounded-2xl bg-teal-700 px-6 py-10 text-white">
        <h1 className="text-3xl font-bold">Rehber öğretmenler için dijital materyaller</h1>
        <p className="mt-3 max-w-2xl text-teal-50">
          Videolar, eğitsel oyunlar ve slaytlar tek yerde. Ücretsiz demolara göz atın,
          satın aldığınız materyallere e-posta ile giriş yaparak ulaşın.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/oyunlar"
            className="rounded-md bg-white px-4 py-2 text-sm font-semibold text-teal-800 hover:bg-teal-50"
          >
            Demo oyunları dene
          </Link>
          <a
            href={SITE.shopierUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-md border border-white/70 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
          >
            Mağazaya git ↗
          </a>
        </div>
      </section>

      {empty && (
        <p className="rounded-xl border border-slate-200 bg-white p-6 text-slate-500">
          İçerikler yakında eklenecek.
        </p>
      )}

      <Section title="Ücretsiz dene" href="/oyunlar" materials={games} ownedIds={ownedIds} />
      <Section title="Videolar" href="/videolar" materials={videos} ownedIds={ownedIds} />
      <Section
        title="Materyaller"
        href="/materyaller"
        materials={materials}
        ownedIds={ownedIds}
      />
    </div>
  );
}
