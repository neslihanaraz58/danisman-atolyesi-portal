import MaterialCard from "@/components/MaterialCard";
import { createClient } from "@/lib/supabase/server";
import {
  MATERIAL_COLUMNS,
  getOwnedMaterials,
  type Material,
} from "@/lib/materials";

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data } = await supabase
    .from("materials")
    .select(MATERIAL_COLUMNS)
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  const materials = (data ?? []) as Material[];
  const free = materials.filter((m) => m.visibility === "public");
  const paid = materials.filter((m) => m.visibility === "private");

  const ownedIds = new Set<string>();
  if (user) {
    for (const m of await getOwnedMaterials(supabase)) ownedIds.add(m.id);
  }

  return (
    <div className="space-y-12">
      <section className="rounded-2xl bg-teal-700 px-6 py-10 text-white">
        <h1 className="text-3xl font-bold">Rehber öğretmenler için dijital materyaller</h1>
        <p className="mt-3 max-w-2xl text-teal-50">
          Videolar, eğitsel oyunlar ve slaytlar tek yerde. Ücretsiz demolara
          göz atın, satın aldığınız setlere e-posta ile giriş yaparak ulaşın.
        </p>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-bold">Ücretsiz içerikler</h2>
        {free.length === 0 ? (
          <p className="text-slate-500">Yakında burada ücretsiz içerikler olacak.</p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {free.map((m) => (
              <MaterialCard key={m.id} material={m} />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-4 text-xl font-bold">Materyal setleri</h2>
        {paid.length === 0 ? (
          <p className="text-slate-500">Setler yakında eklenecek.</p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {paid.map((m) => (
              <MaterialCard key={m.id} material={m} owned={ownedIds.has(m.id)} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
