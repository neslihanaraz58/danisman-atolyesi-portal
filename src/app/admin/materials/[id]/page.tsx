import { notFound } from "next/navigation";
import Flash from "@/components/admin/Flash";
import MaterialForm from "@/components/admin/MaterialForm";
import { createClient } from "@/lib/supabase/server";

export default async function EditMaterialPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;
  const supabase = await createClient();

  const { data: material } = await supabase
    .from("materials")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (!material) notFound();

  const { data: content } = await supabase
    .from("material_content")
    .select("embed_url, file_path")
    .eq("material_id", id)
    .maybeSingle();

  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="text-xl font-bold">Materyali düzenle</h1>
      <Flash error={error} />
      <MaterialForm
        values={{
          ...material,
          embed_url: content?.embed_url ?? "",
          file_path: content?.file_path ?? null,
        }}
      />
    </div>
  );
}
