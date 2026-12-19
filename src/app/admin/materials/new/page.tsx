import Flash from "@/components/admin/Flash";
import MaterialForm from "@/components/admin/MaterialForm";

export default async function NewMaterialPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="text-xl font-bold">Yeni materyal</h1>
      <Flash error={error} />
      <MaterialForm />
    </div>
  );
}
