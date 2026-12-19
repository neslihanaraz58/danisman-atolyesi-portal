"use client";

import Link from "next/link";

// Sayfada beklenmedik bir hata olursa, teknik ayrıntıyı ekranda gösterir
// (hatanın sebebini birlikte bulabilmek için).
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-xl space-y-4 rounded-xl border border-red-200 bg-red-50 p-6">
      <h1 className="text-lg font-bold text-red-900">Bir hata oluştu</h1>
      <p className="text-sm text-red-900">
        Sayfa yüklenirken beklenmedik bir sorun çıktı. Aşağıdaki teknik bilgiyi
        destek için paylaşabilirsiniz.
      </p>
      <pre className="overflow-x-auto whitespace-pre-wrap rounded-md bg-white p-3 text-xs text-slate-800">
        {error.message || "Bilinmeyen hata"}
        {error.digest ? `\nKod: ${error.digest}` : ""}
      </pre>
      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
        >
          Tekrar dene
        </button>
        <Link href="/" className="rounded-md border border-slate-300 px-4 py-2 text-sm hover:bg-white">
          Ana sayfa
        </Link>
      </div>
    </div>
  );
}
