import Link from "next/link";
import Flash from "@/components/admin/Flash";
import ConfirmButton from "@/components/admin/ConfirmButton";
import { createClient } from "@/lib/supabase/server";
import { deleteMaterial } from "./actions";

export default async function AdminHome({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const { ok, error } = await searchParams;
  const supabase = await createClient();

  const { data } = await supabase
    .from("materials")
    .select("id, slug, title, category, visibility, is_published, sort_order")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  const materials = data ?? [];

  return (
    <div className="space-y-4">
      <Flash ok={ok} error={error} />
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Materyaller ({materials.length})</h1>
        <Link
          href="/admin/materials/new"
          className="rounded-md bg-teal-700 px-3 py-2 text-sm font-medium text-white hover:bg-teal-800"
        >
          + Yeni materyal
        </Link>
      </div>

      {materials.length === 0 ? (
        <p className="rounded-xl border border-slate-200 bg-white p-6 text-slate-600">
          Henüz materyal yok. "Yeni materyal" ile ilkini ekleyin.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-2">Başlık</th>
                <th className="px-4 py-2">Kategori</th>
                <th className="px-4 py-2">Erişim</th>
                <th className="px-4 py-2">Durum</th>
                <th className="px-4 py-2" />
              </tr>
            </thead>
            <tbody>
              {materials.map((m) => (
                <tr key={m.id} className="border-t border-slate-100">
                  <td className="px-4 py-2 font-medium">{m.title}</td>
                  <td className="px-4 py-2 text-slate-600">{m.category ?? "-"}</td>
                  <td className="px-4 py-2">
                    {m.visibility === "public" ? "Herkese açık" : "Özel"}
                  </td>
                  <td className="px-4 py-2">
                    {m.is_published ? (
                      <span className="text-emerald-700">Yayında</span>
                    ) : (
                      <span className="text-slate-500">Taslak</span>
                    )}
                  </td>
                  <td className="flex justify-end gap-3 px-4 py-2">
                    <Link href={`/materyal/${m.slug}`} className="text-slate-600 underline">
                      Aç
                    </Link>
                    <Link href={`/admin/materials/${m.id}`} className="text-teal-700 underline">
                      Düzenle
                    </Link>
                    <form action={deleteMaterial}>
                      <input type="hidden" name="id" value={m.id} />
                      <ConfirmButton
                        message={`"${m.title}" silinsin mi? Bu materyale tanımlı tüm erişimler de silinir.`}
                        className="text-red-700 underline"
                      >
                        Sil
                      </ConfirmButton>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
