// Ortam değişkenlerini okur, sık yapılan yazım hatalarını temizler
// (boşluk, tırnak, sondaki "/" veya "/rest/v1") ve anlaşılır hata verir.
// NOT: process.env.NEXT_PUBLIC_* ifadeleri derleme sırasında koda gömüldüğü için
// bu şekilde (tam adıyla) yazılmalıdır.

function clean(value: string | undefined): string {
  return (value ?? "").trim().replace(/^["']+|["']+$/g, "").trim();
}

export function getSupabaseEnv(): { url: string; key: string } {
  const rawUrl = clean(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const key = clean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  const url = rawUrl.replace(/\/+$/, "").replace(/\/rest\/v1$/, "");

  if (!/^https?:\/\/[^\s/]+\.[^\s/]+/i.test(url)) {
    // Proje adresi herkese açık bir bilgi olduğu için başlangıcı hata mesajına yazılır.
    throw new Error(
      `NEXT_PUBLIC_SUPABASE_URL gecersiz. Uzunluk=${rawUrl.length}, baslangic="${rawUrl.slice(0, 12)}". Deger https:// ile baslayan Project URL olmali.`
    );
  }
  if (!key) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_ANON_KEY bos veya tanimsiz. Vercel ortam degiskenini kontrol edin."
    );
  }
  if (key.startsWith("http")) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_ANON_KEY bir web adresi gibi gorunuyor. URL ve anahtar degerleri karismis olabilir."
    );
  }

  return { url, key };
}
