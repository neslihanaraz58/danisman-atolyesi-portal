import Link from "next/link";
import { saveMaterial } from "@/app/admin/actions";
import ImageUpload from "./ImageUpload";
import HtmlUpload from "./HtmlUpload";
import { categoryOptions } from "@/lib/categories";

export type MaterialFormValues = {
  id?: string;
  title?: string;
  slug?: string;
  description?: string | null;
  category?: string | null;
  visibility?: "public" | "private";
  is_published?: boolean;
  cover_path?: string | null;
  shopier_url?: string | null;
  sort_order?: number;
  embed_url?: string | null;
  file_path?: string | null;
};

const input =
  "w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-teal-600";
const label = "block text-sm font-medium mb-1";
const hint = "mt-1 text-xs text-slate-500";

export default function MaterialForm({ values = {} }: { values?: MaterialFormValues }) {
  return (
    <form action={saveMaterial} className="space-y-5 rounded-xl border border-slate-200 bg-white p-6">
      {values.id && <input type="hidden" name="id" value={values.id} />}

      <div>
        <label className={label} htmlFor="title">Başlık *</label>
        <input id="title" name="title" required defaultValue={values.title ?? ""} className={input} />
      </div>

      <div>
        <label className={label} htmlFor="description">Açıklama</label>
        <textarea
          id="description"
          name="description"
          rows={3}
          defaultValue={values.description ?? ""}
          className={input}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="category">Kategori</label>
          <select
            id="category"
            name="category"
            defaultValue={values.category ?? ""}
            className={input}
          >
            <option value="">(Seçilmedi)</option>
            {categoryOptions(values.category).map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <p className={hint}>
            "Video" kategorisi Videolar, "Oyun" (herkese açık) kategorisi Oyunlar (Demo)
            sayfasında listelenir.
          </p>
        </div>
        <div>
          <label className={label} htmlFor="visibility">Erişim</label>
          <select
            id="visibility"
            name="visibility"
            defaultValue={values.visibility ?? "private"}
            className={input}
          >
            <option value="private">Özel (satın alanlar görür)</option>
            <option value="public">Herkese açık (ücretsiz demo)</option>
          </select>
        </div>
      </div>

      <div>
        <label className={label} htmlFor="embed_url">Embed adresi veya iframe kodu</label>
        <textarea
          id="embed_url"
          name="embed_url"
          rows={2}
          defaultValue={values.embed_url ?? ""}
          placeholder="https://www.youtube.com/embed/..."
          className={input}
        />
        <p className={hint}>
          YouTube/Vimeo/Wordwall/Genially gibi servislerden aldığınız "yerleştir (embed)" kodunu
          olduğu gibi yapıştırabilirsiniz, adresi kendisi ayıklar.
        </p>
      </div>

      <div>
        <span className={label}>Oyun / etkinlik dosyası (HTML)</span>
        <HtmlUpload initialPath={values.file_path} />
      </div>

      <div>
        <span className={label}>Kapak görseli</span>
        <ImageUpload initialPath={values.cover_path} />
      </div>

      <div>
        <label className={label} htmlFor="shopier_url">Shopier ürün bağlantısı</label>
        <input
          id="shopier_url"
          name="shopier_url"
          type="url"
          defaultValue={values.shopier_url ?? ""}
          placeholder="https://www.shopier.com/..."
          className={input}
        />
        <p className={hint}>
          Herkese açık bir oyunda bu alan doluysa kart "Demo" (tam sürüm satışta), boşsa
          "Ücretsiz" görünür.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="slug">Sayfa adresi (boş bırakırsanız başlıktan üretilir)</label>
          <input id="slug" name="slug" defaultValue={values.slug ?? ""} className={input} />
        </div>
        <div>
          <label className={label} htmlFor="sort_order">Sıra (küçük olan önce)</label>
          <input
            id="sort_order"
            name="sort_order"
            type="number"
            defaultValue={values.sort_order ?? 0}
            className={input}
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="is_published"
          defaultChecked={values.is_published ?? false}
        />
        Yayında (işaretli değilse taslak, yalnızca siz görürsünüz)
      </label>

      <div className="flex gap-3">
        <button
          type="submit"
          className="rounded-md bg-teal-700 px-4 py-2 font-medium text-white hover:bg-teal-800"
        >
          Kaydet
        </button>
        <Link href="/admin" className="rounded-md border border-slate-300 px-4 py-2 hover:bg-slate-50">
          Vazgeç
        </Link>
      </div>
    </form>
  );
}
