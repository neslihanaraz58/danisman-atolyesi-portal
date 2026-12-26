import type { Metadata } from "next";
import CatalogPage from "@/components/CatalogPage";
import { createClient } from "@/lib/supabase/server";
import { loadCatalog } from "@/lib/materials";

export const metadata: Metadata = { title: "Videolar" };

export default async function VideosPage() {
  const supabase = await createClient();
  const { materials, ownedIds } = await loadCatalog(supabase, { category: "Video" });

  return (
    <CatalogPage
      title="Videolar"
      intro="Materyallerin nasıl kullanıldığını gösteren tanıtım ve uygulama videoları."
      materials={materials}
      ownedIds={ownedIds}
      emptyText="Videolar yakında eklenecek."
    />
  );
}
