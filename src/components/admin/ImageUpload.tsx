"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

const BUCKET = "material-covers";
const MAX_BYTES = 5 * 1024 * 1024;

export default function ImageUpload({ initialPath }: { initialPath?: string | null }) {
  const [path, setPath] = useState(initialPath ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const previewUrl = path
    ? createClient().storage.from(BUCKET).getPublicUrl(path).data.publicUrl
    : null;

  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);

    if (!file.type.startsWith("image/")) {
      setError("Lütfen bir görsel dosyası seçin (JPG, PNG, WebP).");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("Görsel 5 MB'tan küçük olmalı.");
      return;
    }

    setBusy(true);
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
    const newPath = `${crypto.randomUUID()}.${ext || "jpg"}`;
    const { error: uploadError } = await createClient()
      .storage.from(BUCKET)
      .upload(newPath, file, { contentType: file.type, cacheControl: "3600" });
    setBusy(false);

    if (uploadError) {
      setError(`Yüklenemedi: ${uploadError.message}`);
      return;
    }
    setPath(newPath);
  }

  return (
    <div className="space-y-2">
      <input type="hidden" name="cover_path" value={path} />
      {previewUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={previewUrl}
          alt="Kapak önizleme"
          className="aspect-video w-full max-w-xs rounded-md border border-slate-200 object-cover"
        />
      )}
      <input
        type="file"
        accept="image/*"
        onChange={onChange}
        disabled={busy}
        className="block text-sm"
      />
      {busy && <p className="text-sm text-slate-500">Yükleniyor...</p>}
      {error && <p className="text-sm text-red-700">{error}</p>}
      {path && !busy && (
        <button
          type="button"
          onClick={() => setPath("")}
          className="text-sm text-slate-600 underline"
        >
          Kapağı kaldır
        </button>
      )}
    </div>
  );
}
