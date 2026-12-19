import type { Metadata } from "next";
import MaterialCard from "@/components/MaterialCard";
import { createClient } from "@/lib/supabase/server";
import { getOwnedMaterials } from "@/lib/materials";

export const metadata: Metadata = { title: "Materyallerim" };

export default async function MyMaterialsPage() {
  const supabase = await createClient();
  const materials = await getOwnedMaterials(supabase);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Materyallerim</h1>
      {materials.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <p className="font-medium">Henüz hesabınıza tanımlı materyal yok.</p>
          <p className="mt-1 text-sm text-slate-600">
            Satın alma yaptıysanız, sipariş verdiğiniz e-posta adresiyle giriş
            yaptığınızdan emin olun. Tanımlama için kısa bir süre gerekebilir.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {materials.map((m) => (
            <MaterialCard key={m.id} material={m} owned />
          ))}
        </div>
      )}
    </div>
  );
}
