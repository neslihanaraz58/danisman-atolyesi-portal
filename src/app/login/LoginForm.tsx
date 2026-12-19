"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Props = { initialError?: string; next: string };

export default function LoginForm({ initialError, next }: Props) {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError ?? null);

  const normalizedEmail = email.trim().toLowerCase();

  async function sendLink(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email: normalizedEmail,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });
    setLoading(false);
    if (error) {
      setError(
        error.status === 429
          ? "Çok sık deneme yapıldı. Birkaç dakika sonra tekrar deneyin."
          : "Bağlantı gönderilemedi. E-posta adresini kontrol edip tekrar deneyin."
      );
      return;
    }
    setStep("code");
  }

  async function verifyCode(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.verifyOtp({
      email: normalizedEmail,
      token: code.trim(),
      type: "email",
    });
    if (error) {
      setLoading(false);
      setError("Kod hatalı veya süresi dolmuş. Yeni bir bağlantı isteyebilirsiniz.");
      return;
    }
    // Tam sayfa yönlendirme: sunucu tarafı yeni oturum çerezini görsün.
    window.location.href = next;
  }

  return (
    <div className="mt-5 space-y-4">
      {error && (
        <p className="rounded-md bg-red-50 p-3 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}

      {step === "email" ? (
        <form onSubmit={sendLink} className="space-y-3">
          <label className="block text-sm font-medium" htmlFor="email">
            E-posta adresi
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-teal-600"
            placeholder="ornek@eposta.com"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-teal-700 px-4 py-2 font-medium text-white hover:bg-teal-800 disabled:opacity-60"
          >
            {loading ? "Gönderiliyor..." : "Giriş bağlantısı gönder"}
          </button>
        </form>
      ) : (
        <div className="space-y-4">
          <p className="rounded-md bg-teal-50 p-3 text-sm text-teal-900">
            <strong>{normalizedEmail}</strong> adresine giriş bağlantısı
            gönderildi. E-postanızdaki bağlantıya tıklayın. Gelmediyse spam
            klasörüne de bakın.
          </p>
          <form onSubmit={verifyCode} className="space-y-3">
            <label className="block text-sm font-medium" htmlFor="code">
              Bağlantı açılmıyorsa e-postadaki kodu yazın
            </label>
            <input
              id="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 tracking-widest outline-none focus:border-teal-600"
              placeholder="123456"
            />
            <button
              type="submit"
              disabled={loading || code.trim().length < 6}
              className="w-full rounded-md border border-teal-700 px-4 py-2 font-medium text-teal-800 hover:bg-teal-50 disabled:opacity-60"
            >
              Kodla giriş yap
            </button>
          </form>
          <button
            type="button"
            onClick={() => {
              setStep("email");
              setCode("");
              setError(null);
            }}
            className="text-sm text-slate-600 underline"
          >
            Farklı e-posta kullan / yeniden gönder
          </button>
        </div>
      )}
    </div>
  );
}
