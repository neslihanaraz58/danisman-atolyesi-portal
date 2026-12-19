import Flash from "@/components/admin/Flash";
import ConfirmButton from "@/components/admin/ConfirmButton";
import { createClient } from "@/lib/supabase/server";
import {
  addAccess,
  addSubscription,
  deleteAccess,
  deleteSubscription,
} from "../actions";

const input =
  "w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-teal-600";
const card = "space-y-3 rounded-xl border border-slate-200 bg-white p-5";
const btn =
  "rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800";

function fmt(date: string | null): string {
  return date ? new Date(date).toLocaleDateString("tr-TR") : "Süresiz";
}

export default async function AccessPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string; q?: string }>;
}) {
  const { ok, error, q } = await searchParams;
  const search = (q ?? "").trim().toLowerCase().replace(/[%,()]/g, "");
  const supabase = await createClient();

  const { data: materials } = await supabase
    .from("materials")
    .select("id, title, visibility, is_published")
    .order("title");

  let accessQuery = supabase
    .from("user_access")
    .select("id, email, expires_at, note, created_at, materials(title)")
    .order("created_at", { ascending: false })
    .limit(200);
  if (search) accessQuery = accessQuery.ilike("email", `%${search}%`);
  const { data: access } = await accessQuery;

  const { data: subs } = await supabase
    .from("subscriptions")
    .select("id, email, starts_at, expires_at, note")
    .order("expires_at", { ascending: false })
    .limit(100);

  const now = new Date();

  return (
    <div className="space-y-8">
      <Flash ok={ok} error={error} />

      <section className={card}>
        <h2 className="text-lg font-bold">Erişim tanımla (satın alma sonrası)</h2>
        <p className="text-sm text-slate-600">
          Shopier siparişindeki e-posta adreslerini yazın. Birden fazla adres için her
          birini yeni satıra yazabilirsiniz. Seçtiğiniz her materyal, her adrese tanımlanır.
        </p>
        <form action={addAccess} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor="emails">
              E-posta adres(ler)i
            </label>
            <textarea id="emails" name="emails" rows={3} required className={input} />
          </div>
          <fieldset>
            <legend className="mb-1 text-sm font-medium">Materyaller</legend>
            <div className="max-h-56 space-y-1 overflow-y-auto rounded-md border border-slate-200 p-3">
              {(materials ?? []).map((m) => (
                <label key={m.id} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="material_id" value={m.id} />
                  {m.title}
                  {m.visibility === "public" && (
                    <span className="text-xs text-slate-400">(herkese açık)</span>
                  )}
                  {!m.is_published && (
                    <span className="text-xs text-slate-400">(taslak)</span>
                  )}
                </label>
              ))}
              {(materials ?? []).length === 0 && (
                <p className="text-sm text-slate-500">Önce materyal ekleyin.</p>
              )}
            </div>
          </fieldset>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium" htmlFor="expires_at">
                Bitiş tarihi (boşsa süresiz)
              </label>
              <input id="expires_at" name="expires_at" type="date" className={input} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium" htmlFor="note">
                Not (örn. Shopier sipariş no)
              </label>
              <input id="note" name="note" className={input} />
            </div>
          </div>
          <button type="submit" className={btn}>Erişimi kaydet</button>
        </form>
      </section>

      <section className={card}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Tanımlı erişimler</h2>
          <form className="flex gap-2" method="get">
            <input
              name="q"
              defaultValue={q ?? ""}
              placeholder="E-posta ara"
              className="rounded-md border border-slate-300 px-3 py-1.5 text-sm"
            />
            <button type="submit" className="rounded-md border border-slate-300 px-3 py-1.5 text-sm">
              Ara
            </button>
          </form>
        </div>
        {(access ?? []).length === 0 ? (
          <p className="text-sm text-slate-500">Kayıt yok.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-slate-600">
                <tr>
                  <th className="py-2 pr-4">E-posta</th>
                  <th className="py-2 pr-4">Materyal</th>
                  <th className="py-2 pr-4">Bitiş</th>
                  <th className="py-2 pr-4">Not</th>
                  <th className="py-2" />
                </tr>
              </thead>
              <tbody>
                {(access ?? []).map((a) => {
                  const title = (a.materials as unknown as { title: string } | null)?.title;
                  const expired = a.expires_at && new Date(a.expires_at) <= now;
                  return (
                    <tr key={a.id} className="border-t border-slate-100">
                      <td className="py-2 pr-4">{a.email}</td>
                      <td className="py-2 pr-4">{title ?? "-"}</td>
                      <td className={`py-2 pr-4 ${expired ? "text-red-700" : ""}`}>
                        {fmt(a.expires_at)}
                        {expired && " (doldu)"}
                      </td>
                      <td className="py-2 pr-4 text-slate-500">{a.note ?? ""}</td>
                      <td className="py-2 text-right">
                        <form action={deleteAccess}>
                          <input type="hidden" name="id" value={a.id} />
                          <ConfirmButton
                            message={`${a.email} adresinin erişimi silinsin mi?`}
                            className="text-red-700 underline"
                          >
                            Sil
                          </ConfirmButton>
                        </form>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className={card}>
        <h2 className="text-lg font-bold">Sezonluk abonelik</h2>
        <p className="text-sm text-slate-600">
          Abonelik süresince kişi, tüm özel materyalleri görür.
        </p>
        <form action={addSubscription} className="grid gap-3 sm:grid-cols-4">
          <input name="email" type="email" required placeholder="E-posta" className={input} />
          <input name="expires_at" type="date" required className={input} />
          <input name="note" placeholder="Not" className={input} />
          <button type="submit" className={btn}>Abonelik ekle</button>
        </form>
        {(subs ?? []).length > 0 && (
          <table className="w-full text-left text-sm">
            <thead className="text-slate-600">
              <tr>
                <th className="py-2 pr-4">E-posta</th>
                <th className="py-2 pr-4">Bitiş</th>
                <th className="py-2 pr-4">Not</th>
                <th className="py-2" />
              </tr>
            </thead>
            <tbody>
              {(subs ?? []).map((s) => {
                const expired = new Date(s.expires_at) <= now;
                return (
                  <tr key={s.id} className="border-t border-slate-100">
                    <td className="py-2 pr-4">{s.email}</td>
                    <td className={`py-2 pr-4 ${expired ? "text-red-700" : ""}`}>
                      {fmt(s.expires_at)}
                      {expired && " (doldu)"}
                    </td>
                    <td className="py-2 pr-4 text-slate-500">{s.note ?? ""}</td>
                    <td className="py-2 text-right">
                      <form action={deleteSubscription}>
                        <input type="hidden" name="id" value={s.id} />
                        <ConfirmButton
                          message={`${s.email} aboneliği silinsin mi?`}
                          className="text-red-700 underline"
                        >
                          Sil
                        </ConfirmButton>
                      </form>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
