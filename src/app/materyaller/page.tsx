import type { Metadata } from "next";
import CatalogPage from "@/components/CatalogPage";
import { createClient } from "@/lib/supabase/server";
import { loadCatalog } from "@/lib/materials";

export const metadata: Metadata = { title: "Materyaller" };

export default async function MaterialsPage() {
  const supabase = await createClient();
  const { materials, ownedIds } = await loadCatalog(supabase, { visibility: "private" });

  return (
    <CatalogPage
      title="Materyaller"
      intro="Rehber öğretmenler için hazırlanmış materyal setleri. Satın aldığınız setlere, sipariş verdiğiniz e-posta adresiyle giriş yaparak ulaşırsınız."
      materials={materials}
      ownedIds={ownedIds}
      emptyText="Materyaller yakında eklenecek."
      showStoreButton
    />
  );
}
