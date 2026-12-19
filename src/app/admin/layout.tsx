import Link from "next/link";
import type { Metadata } from "next";
import { getAdminContext } from "@/lib/admin";

export const metadata: Metadata = { title: "Yönetim" };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isAdmin } = await getAdminContext();

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-xl space-y-3 rounded-xl border border-amber-200 bg-amber-50 p-6">
        <h1 className="text-lg font-bold text-amber-900">Yönetici yetkiniz yok</h1>
        <p className="text-sm text-amber-900">
          <strong>{user.email}</strong> adresi yönetici olarak tanımlı değil. Yönetici
          olarak eklemek için Supabase → SQL Editor'da şunu çalıştırın:
        </p>
        <pre className="overflow-x-auto rounded-md bg-white p-3 text-xs">
          {`insert into public.admins (email) values ('${(user.email ?? "").toLowerCase()}');`}
        </pre>
        <p className="text-sm text-amber-900">Sonra bu sayfayı yenileyin.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <nav className="flex flex-wrap items-center gap-4 border-b border-slate-200 pb-3 text-sm">
        <span className="font-bold">Yönetim</span>
        <Link href="/admin" className="hover:text-teal-700">Materyaller</Link>
        <Link href="/admin/access" className="hover:text-teal-700">Erişimler</Link>
        <Link href="/" className="ml-auto text-slate-500 hover:text-teal-700">
          Siteyi gör
        </Link>
      </nav>
      {children}
    </div>
  );
}
