// ÖRNEK VERİ: Acenta adları ve fiyatlar uydurma. Ana sayfadaki karşılaştırma için.

export type Dahil = "konaklama" | "kahvalti" | "aksam" | "rehber" | "girisler" | "donus";

export const dahilAdlari: Record<Dahil, string> = {
  konaklama: "Konaklama",
  kahvalti: "Kahvaltı",
  aksam: "Akşam yemeği",
  rehber: "Rehber",
  girisler: "Müze girişleri",
  donus: "Dönüş ulaşımı",
};

export const dahilSirasi: Dahil[] = ["konaklama", "kahvalti", "aksam", "rehber", "girisler", "donus"];

export type OrnekTur = {
  id: string;
  acenta: string;
  ad: string;
  gece: number;
  kalkis: string;
  baslangicFiyati: number;
  herSeyDahilFiyat: number;
  dahil: Dahil[];
  ekstraNotu: string;
  sonKontrol: string;
};

export const ornekKarsilastirma = {
  rotaAdi: "Doğu Ekspresi ve Kars",
  rotaSlug: "dogu-ekspresi",
  turlar: [
    {
      id: "a",
      acenta: "A Turizm",
      ad: "Doğu Ekspresi ve Kars",
      gece: 4,
      kalkis: "Ankara",
      baslangicFiyati: 24900,
      herSeyDahilFiyat: 27400,
      dahil: ["konaklama", "kahvalti", "rehber", "donus"],
      ekstraNotu: "Akşam yemekleri ve müze girişleri ayrıca ödeniyor.",
      sonKontrol: "2 gün önce",
    },
    {
      id: "b",
      acenta: "B Seyahat",
      ad: "Doğu Ekspresi, Ani ve Çıldır",
      gece: 3,
      kalkis: "Ankara",
      baslangicFiyati: 19900,
      herSeyDahilFiyat: 28100,
      dahil: ["konaklama", "kahvalti", "rehber"],
      ekstraNotu: "Dönüş uçağı, akşam yemekleri ve girişler ayrıca ödeniyor.",
      sonKontrol: "5 gün önce",
    },
    {
      id: "c",
      acenta: "C Tur",
      ad: "Doğu Ekspresi, dönüş uçakla",
      gece: 5,
      kalkis: "Ankara",
      baslangicFiyati: 29500,
      herSeyDahilFiyat: 29900,
      dahil: ["konaklama", "kahvalti", "aksam", "rehber", "girisler", "donus"],
      ekstraNotu: "Sadece öğle yemekleri ayrıca ödeniyor.",
      sonKontrol: "Bugün",
    },
  ] satisfies OrnekTur[],
};
