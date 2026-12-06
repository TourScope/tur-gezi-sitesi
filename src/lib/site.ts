// Sitenin adı ve menüsü tek yerde. Marka adı değişirse önce burayı değiştir.

export const site = {
  name: "Turla",
  slogan: "Türkiye’deki turlar, tek haritada",
  aciklama:
    "Farklı acentaların turlarını rota, fiyat ve fiyata dahil olanlarla yan yana gör. Beğendiğin turu acentanın kendi sitesinde incele.",
  /** İletişim adresi. Alan adı alınana kadar YER TUTUCU (example.com hiçbir yere ulaşmaz); kişisel adres yazılmaz. */
  eposta: "iletisim@example.com",
  /**
   * KVKK'daki veri sorumlusu (unvan, adres, MERSİS). Henüz kararlaştırılmadı: null iken hukuki sayfalarda
   * "[Veri sorumlusu: karar bekliyor]" yer tutucusu görünür. Uydurma bilgi yazılmaz.
   */
  veriSorumlusu: null as string | null,
} as const;

export const anaMenu = [
  { href: "/turlar", label: "Turlar" },
  { href: "/yerler", label: "Gezilecek yerler" },
  { href: "/notlar", label: "Gezgin notları" },
  { href: "/nasil-calisir", label: "Nasıl çalışır" },
] as const;

export type MenuOgesi = { href: string; label: string };
