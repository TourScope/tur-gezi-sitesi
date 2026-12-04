// Sitenin adı ve menüsü tek yerde. Marka adı değişirse önce burayı değiştir.

export const site = {
  name: "Turla",
  slogan: "Türkiye’deki turlar, tek haritada",
  aciklama:
    "Farklı acentaların turlarını rota, fiyat ve fiyata dahil olanlarla yan yana gör. Beğendiğin turu acentanın kendi sitesinde incele.",
} as const;

export const anaMenu = [
  { href: "/turlar", label: "Turlar" },
  { href: "/yerler", label: "Gezilecek yerler" },
  { href: "/notlar", label: "Gezgin notları" },
  { href: "/nasil-calisir", label: "Nasıl çalışır" },
] as const;

export type MenuOgesi = { href: string; label: string };
