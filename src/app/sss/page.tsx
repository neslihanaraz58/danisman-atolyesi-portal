import type { Metadata } from "next";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Sık Sorulan Sorular" };

const FAQ: { q: string; a: React.ReactNode }[] = [
  {
    q: "Siteye nasıl giriş yaparım?",
    a: "Şifre gerekmez. Giriş sayfasına sipariş verdiğiniz e-posta adresini yazın. Size tek kullanımlık bir giriş bağlantısı gönderilir. Bağlantıya tıklayın. Bağlantı açılmazsa e-postadaki kodu giriş sayfasındaki kutuya yazabilirsiniz.",
  },
  {
    q: "Giriş e-postası gelmedi, ne yapmalıyım?",
    a: "Önce spam/gereksiz klasörüne bakın ve birkaç dakika bekleyin. Adresi doğru yazdığınızdan emin olun. Hâlâ gelmediyse giriş sayfasından yeniden bağlantı isteyin. Sorun sürerse bize ulaşın.",
  },
  {
    q: "Satın aldım ama materyali göremiyorum.",
    a: "Siteye, Shopier siparişinde yazdığınız e-posta adresiyle giriş yapmalısınız. Farklı bir adresle girerseniz materyaller görünmez. Erişim, siparişinizden sonra hesabınıza tanımlanır ve bu kısa bir süre alabilir. Yine de göremiyorsanız sipariş bilgilerinizle bize yazın.",
  },
  {
    q: "Oyunlar akıllı tahtada nasıl açılır?",
    a: "Oyunlar tarayıcıda çalışır, ayrıca bir program kurmanız gerekmez. Tahtanın tarayıcısından siteye giriş yapıp oyunu açın. Tam ekran için tarayıcınızın tam ekran düğmesini veya F11 tuşunu kullanabilirsiniz. Tahtanın internete bağlı olması gerekir.",
  },
  {
    q: "PDF ve dosya olarak teslim edilen ürünleri nasıl alırım?",
    a: "Bu ürünler, satın alma sonrasında Shopier üzerinden size iletilir. Sitedeki üyelik alanı, ürünle birlikte sunulan oyun, slayt ve videolar içindir.",
  },
  {
    q: "Erişim süresi ve iade koşulları nelerdir?",
    a: "Erişim süresi ve iade koşulları ürüne göre değişebilir. Ürünün Shopier sayfasındaki açıklamaya ve mağaza koşullarına bakın. Sorularınız için bizimle iletişime geçebilirsiniz.",
  },
];

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-2xl font-bold">Sık Sorulan Sorular</h1>

      <div className="space-y-3">
        {FAQ.map((item) => (
          <details
            key={item.q}
            className="group rounded-xl border border-slate-200 bg-white p-4"
          >
            <summary className="cursor-pointer list-none font-medium">
              <span className="mr-2 text-teal-700 group-open:hidden">+</span>
              <span className="mr-2 hidden text-teal-700 group-open:inline">−</span>
              {item.q}
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">{item.a}</p>
          </details>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
        Sorunuzun cevabını bulamadıysanız{" "}
        {SITE.contactEmail ? (
          <>
            <a href={`mailto:${SITE.contactEmail}`} className="text-teal-700 underline">
              {SITE.contactEmail}
            </a>{" "}
            adresine yazabilir veya{" "}
          </>
        ) : null}
        <a
          href={SITE.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-teal-700 underline"
        >
          Instagram
        </a>{" "}
        üzerinden mesaj gönderebilirsiniz.
      </div>
    </div>
  );
}
