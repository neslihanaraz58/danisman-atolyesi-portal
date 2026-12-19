import "./globals.css";
import Link from "next/link";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: {
    default: "Danışman Atölyesi",
    template: "%s | Danışman Atölyesi",
  },
  description:
    "Rehber öğretmenler için dijital materyaller: videolar, eğitsel oyunlar ve slaytlar.",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let isAdmin = false;
  if (user) {
    const { data } = await supabase.rpc("is_admin");
    isAdmin = data === true;
  }

  return (
    <html lang="tr">
      <body className="min-h-screen antialiased">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
            <Link href="/" className="text-lg font-bold text-teal-700">
              Danışman Atölyesi
            </Link>
            <nav className="flex items-center gap-4 text-sm">
              <Link href="/" className="hover:text-teal-700">
                Vitrin
              </Link>
              <Link href="/materyallerim" className="hover:text-teal-700">
                Materyallerim
              </Link>
              {isAdmin && (
                <Link href="/admin" className="hover:text-teal-700">
                  Yönetim
                </Link>
              )}
              {user ? (
                <form action="/auth/signout" method="post">
                  <button
                    type="submit"
                    className="rounded-md border border-slate-300 px-3 py-1.5 hover:bg-slate-50"
                  >
                    Çıkış
                  </button>
                </form>
              ) : (
                <Link
                  href="/login"
                  className="rounded-md bg-teal-700 px-3 py-1.5 font-medium text-white hover:bg-teal-800"
                >
                  Giriş
                </Link>
              )}
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
        <footer className="mx-auto max-w-6xl px-4 py-8 text-sm text-slate-500">
          © {new Date().getFullYear()} Danışman Atölyesi
        </footer>
      </body>
    </html>
  );
}
