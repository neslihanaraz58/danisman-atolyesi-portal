// Menü sayfaları bu kategorilere göre süzer: "Video" ve "Oyun" özel anlam taşır.
export const CATEGORIES = [
  "Video",
  "Oyun",
  "Slayt",
  "Kitapçık",
  "Etkinlik",
  "Veli Çalışmaları",
  "Kartlar",
  "Diğer",
];

// Eskiden serbest yazılmış bir kategori varsa listede kaybolmasın.
export function categoryOptions(current?: string | null): string[] {
  return current && !CATEGORIES.includes(current) ? [...CATEGORIES, current] : [...CATEGORIES];
}
