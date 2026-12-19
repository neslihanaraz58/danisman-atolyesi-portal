import type { Metadata } from "next";
import LoginForm from "./LoginForm";

export const metadata: Metadata = { title: "Giriş" };

// Yalnızca site içi yollara yönlendirmeye izin verir (açık yönlendirme saldırısını önler).
function safeNext(value: string | undefined): string {
  if (value && value.startsWith("/") && !value.startsWith("//")) return value;
  return "/materyallerim";
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;
  const initialError =
    params.error === "link"
      ? "Giriş bağlantısının süresi dolmuş veya daha önce kullanılmış. E-posta adresinizi tekrar yazarak yeni bir bağlantı isteyin."
      : undefined;

  return (
    <div className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-xl font-bold">Giriş yap</h1>
      <p className="mt-2 text-sm text-slate-600">
        Şifre gerekmez. Sipariş verdiğiniz e-posta adresini yazın, size tek
        kullanımlık bir giriş bağlantısı gönderelim.
      </p>
      <LoginForm initialError={initialError} next={safeNext(params.next)} />
    </div>
  );
}
