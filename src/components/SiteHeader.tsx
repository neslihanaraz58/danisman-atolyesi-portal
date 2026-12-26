import Link from "next/link";
import { SITE } from "@/lib/site";

const LEFT_LINKS = [
  { href: "/videolar", label: "Videolar" },
  { href: "/oyunlar", label: "Oyunlar (Demo)" },
  { href: "/materyaller", label: "Materyaller" },
];

const linkClass = "hover:text-teal-700";

function RightLinks({ loggedIn, isAdmin }: { loggedIn: boolean; isAdmin: boolean }) {
  return (
    <>
      <a
        href={SITE.shopierUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={linkClass}
      >
        Mağaza ↗
      </a>
      {loggedIn && (
        <Link href="/materyallerim" className={linkClass}>
          Materyallerim
        </Link>
      )}
      {isAdmin && (
        <Link href="/admin" className={linkClass}>
          Yönetim
        </Link>
      )}
      {loggedIn ? (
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
    </>
  );
}

export default function SiteHeader({
  loggedIn,
  isAdmin,
}: {
  loggedIn: boolean;
  isAdmin: boolean;
}) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 text-sm">
        <div className="flex items-center gap-6">
          <Link href="/" className="text-lg font-bold text-teal-700">
            {SITE.name}
          </Link>
          <nav className="hidden items-center gap-5 md:flex">
            {LEFT_LINKS.map((l) => (
              <Link key={l.href} href={l.href} className={linkClass}>
                {l.label}
              </Link>
            ))}
          </nav>
        </div>

        <nav className="hidden items-center gap-5 md:flex">
          <RightLinks loggedIn={loggedIn} isAdmin={isAdmin} />
        </nav>

        {/* Telefon ve küçük ekranlar: tek bir açılır menü */}
        <details className="relative md:hidden">
          <summary className="cursor-pointer list-none rounded-md border border-slate-300 px-3 py-1.5">
            Menü ☰
          </summary>
          <div className="absolute right-0 z-20 mt-2 flex w-64 flex-col items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-lg">
            {LEFT_LINKS.map((l) => (
              <Link key={l.href} href={l.href} className={linkClass}>
                {l.label}
              </Link>
            ))}
            <hr className="w-full border-slate-200" />
            <RightLinks loggedIn={loggedIn} isAdmin={isAdmin} />
          </div>
        </details>
      </div>
    </header>
  );
}
