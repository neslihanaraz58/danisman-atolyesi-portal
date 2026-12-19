"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

const BUCKET = "material-files";
const MAX_BYTES = 2 * 1024 * 1024;

export default function HtmlUpload({ initialPath }: { initialPath?: string | null }) {
  const [path, setPath] = useState(initialPath ?? "");
  const [fileName, setFileName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);

    if (!/\.html?$/i.test(file.name)) {
      setError("Lütfen .html uzantılı bir dosya seçin.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("Dosya 2 MB'tan küçük olmalı.");
      return;
    }

    setBusy(true);
    const newPath = `${crypto.randomUUID()}.html`;
    const { error: uploadError } = await createClient()
      .storage.from(BUCKET)
      .upload(newPath, file, { contentType: "text/html", cacheControl: "60" });
    setBusy(false);

    if (uploadError) {
      setError(`Yüklenemedi: ${uploadError.message}`);
      return;
    }
    setPath(newPath);
    setFileName(file.name);
  }

  return (
    <div className="space-y-2">
      <input type="hidden" name="file_path" value={path} />
      <input
        type="file"
        accept=".html,.htm,text/html"
        onChange={onChange}
        disabled={busy}
        className="block text-sm"
      />
      {busy && <p className="text-sm text-slate-500">Yükleniyor...</p>}
      {error && <p className="text-sm text-red-700">{error}</p>}
      {path && !busy && (
        <p className="text-sm text-emerald-800">
          Oyun dosyası yüklü{fileName ? `: ${fileName}` : ""}.{" "}
          <button
            type="button"
            onClick={() => {
              setPath("");
              setFileName("");
            }}
            className="text-slate-600 underline"
          >
            Kaldır
          </button>
        </p>
      )}
      <p className="text-xs text-slate-500">
        Tek dosyada çalışan bir HTML oyunu/etkinliği yükleyin. Yüklü dosya varsa, embed
        adresi yerine bu gösterilir. Kaydet düğmesine basmadan yükleme kalıcı olmaz.
      </p>
    </div>
  );
}
