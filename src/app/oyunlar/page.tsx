import type { Metadata } from "next";
import CatalogPage from "@/components/CatalogPage";
import { createClient } from "@/lib/supabase/server";
import { loadCatalog } from "@/lib/materials";

export const metadata: Metadata = { title: "Oyunlar" };

export default async function GamesPage() {
  const supabase = await createClient();
  const { materials, ownedIds } = await loadCatalog(supabase, {
    category: "Oyun",
    visibility: "public",
  });

  return (
    <CatalogPage
      title="Oyunlar"
      intro="Ücretsiz ve demo eğitsel oyunlar. Akıllı tahtada tarayıcıdan doğrudan oynanır. Demo oyunların tam sürümleri ve diğer materyaller için mağazaya göz atın."
      materials={materials}
      ownedIds={ownedIds}
      emptyText="Demo oyunlar yakında eklenecek."
      showStoreButton
    />
  );
}
