import type { Metadata } from "next";
import CatalogPage from "@/components/CatalogPage";
import { createClient } from "@/lib/supabase/server";
import { loadCatalog } from "@/lib/materials";

export const metadata: Metadata = { title: "Oyunlar (Demo)" };

export default async function GamesPage() {
  const supabase = await createClient();
  const { materials, ownedIds } = await loadCatalog(supabase, {
    category: "Oyun",
    visibility: "public",
  });

  return (
    <CatalogPage
      title="Oyunlar (Demo)"
      intro="Ücretsiz deneyebileceğiniz eğitsel oyunlar. Akıllı tahtada tarayıcıdan doğrudan oynanır. Tam sürümler ve diğer setler için mağazaya göz atın."
      materials={materials}
      ownedIds={ownedIds}
      emptyText="Demo oyunlar yakında eklenecek."
      showStoreButton
    />
  );
}
