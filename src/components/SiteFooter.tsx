import Link from "next/link";
import { SITE } from "@/lib/site";

const button =
  "rounded-md border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50";

export default function SiteFooter() {
  return (
    <footer className="mt-12 border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 md:flex-row md:items-center md:justify-between">
        <div className="space-y-2 text-sm">
          <p className="font-semibold text-teal-700">{SITE.name}</p>
          <p className="text-slate-500">Rehber öğretmenler için dijital materyaller.</p>
          <p className="flex flex-wrap gap-x-4 gap-y-1 text-slate-600">
            <Link href="/sss" className="hover:text-teal-700">
              Sık Sorulan Sorular
            </Link>
            <a
              href={SITE.shopierUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-teal-700"
            >
              Mağaza ↗
            </a>
            {SITE.contactEmail && (
              <a href={`mailto:${SITE.contactEmail}`} className="hover:text-teal-700">
                {SITE.contactEmail}
              </a>
            )}
          </p>
          <p className="text-xs text-slate-400">
            © {new Date().getFullYear()} {SITE.name}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <a
            href={SITE.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={button}
          >
            Instagram
          </a>
          <a
            href={SITE.youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={button}
          >
            YouTube
          </a>
        </div>
      </div>
    </footer>
  );
}
