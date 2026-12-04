// ÖRNEK VERİ: Tasarım için uyduruldu. Gerçek turlar ve fiyatlar sonra eklenecek.
import type { Konum } from "@/lib/cizim";

export type Tema = "tarih" | "doga" | "kis" | "deniz" | "lezzet" | "inanc";

export const temaAdlari: Record<Tema, string> = {
  tarih: "Tarih ve kültür",
  doga: "Doğa ve yayla",
  kis: "Kar ve kış",
  deniz: "Deniz ve koy",
  lezzet: "Lezzet",
  inanc: "İnanç",
};

export type Durak = { ad: string; konum: Konum };

export type Rota = {
  slug: string;
  ad: string;
  kisaAd: string;
  ozet: string;
  turSayisi: number;
  gece: readonly [number, number];
  enDusukFiyat: number;
  sezon: string;
  temalar: Tema[];
  duraklar: Durak[];
  /** Ana sayfa haritasında fiyat etiketinin duracağı yer. */
  etiket: Konum;
};

export const rotalar: Rota[] = [
  {
    slug: "dogu-ekspresi",
    ad: "Doğu Ekspresi ve Kars",
    kisaAd: "Doğu Ekspresi",
    ozet: "Ankara’dan Kars’a trenle karlı bir yolculuk; Ani ve Çıldır Gölü günübirlik.",
    turSayisi: 14,
    gece: [3, 5],
    enDusukFiyat: 19900,
    sezon: "Aralık-Mart",
    temalar: ["kis", "tarih"],
    duraklar: [
      { ad: "Ankara", konum: [32.86, 39.93] },
      { ad: "Kayseri", konum: [35.48, 38.72] },
      { ad: "Sivas", konum: [37.02, 39.75] },
      { ad: "Erzincan", konum: [39.49, 39.75] },
      { ad: "Erzurum", konum: [41.27, 39.9] },
      { ad: "Kars", konum: [43.1, 40.6] },
    ],
    etiket: [40.35, 39.2],
  },
  {
    slug: "karadeniz-yaylalari",
    ad: "Karadeniz yaylaları",
    kisaAd: "Karadeniz",
    ozet: "Sümela, Uzungöl ve Ayder: yeşil vadiler, yayla evleri ve sisli sabahlar.",
    turSayisi: 23,
    gece: [4, 6],
    enDusukFiyat: 14500,
    sezon: "Mayıs-Ekim",
    temalar: ["doga", "lezzet"],
    duraklar: [
      { ad: "Trabzon", konum: [39.72, 41.0] },
      { ad: "Sümela", konum: [39.66, 40.69] },
      { ad: "Uzungöl", konum: [40.29, 40.62] },
      { ad: "Rize", konum: [40.52, 41.02] },
      { ad: "Ayder", konum: [41.1, 40.95] },
      { ad: "Artvin", konum: [41.82, 41.18] },
    ],
    etiket: [40.6, 41.75],
  },
  {
    slug: "gap-mardin",
    ad: "GAP ve Mardin",
    kisaAd: "GAP",
    ozet: "Göbeklitepe’den Mardin’in taş sokaklarına, Mezopotamya’nın izinde.",
    turSayisi: 17,
    gece: [4, 6],
    enDusukFiyat: 16900,
    sezon: "Mart-Kasım",
    temalar: ["tarih", "lezzet", "inanc"],
    duraklar: [
      { ad: "Gaziantep", konum: [37.38, 37.07] },
      { ad: "Şanlıurfa", konum: [38.79, 37.16] },
      { ad: "Göbeklitepe", konum: [38.92, 37.22] },
      { ad: "Harran", konum: [39.03, 36.86] },
      { ad: "Mardin", konum: [40.73, 37.31] },
      { ad: "Midyat", konum: [41.34, 37.42] },
    ],
    etiket: [39.9, 36.45],
  },
  {
    slug: "kapadokya",
    ad: "Kapadokya",
    kisaAd: "Kapadokya",
    ozet: "Peri bacaları, yer altı şehirleri ve gün doğumunda balonlar.",
    turSayisi: 31,
    gece: [2, 3],
    enDusukFiyat: 7900,
    sezon: "Tüm yıl",
    temalar: ["tarih", "doga"],
    duraklar: [
      { ad: "Ankara", konum: [32.86, 39.93] },
      { ad: "Tuz Gölü", konum: [33.54, 38.94] },
      { ad: "Ihlara Vadisi", konum: [34.3, 38.25] },
      { ad: "Derinkuyu", konum: [34.73, 38.37] },
      { ad: "Göreme", konum: [34.83, 38.64] },
      { ad: "Avanos", konum: [34.85, 38.72] },
    ],
    etiket: [34.2, 37.82],
  },
  {
    slug: "ege-antik-kentler",
    ad: "Ege’nin antik kentleri",
    kisaAd: "Ege",
    ozet: "Efes, Afrodisias ve Pamukkale: mermer sokaklar ve beyaz travertenler.",
    turSayisi: 11,
    gece: [3, 4],
    enDusukFiyat: 12400,
    sezon: "Nisan-Kasım",
    temalar: ["tarih"],
    duraklar: [
      { ad: "İzmir", konum: [27.14, 38.42] },
      { ad: "Efes", konum: [27.34, 37.94] },
      { ad: "Afrodisias", konum: [28.72, 37.71] },
      { ad: "Pamukkale", konum: [29.12, 37.92] },
    ],
    etiket: [28.15, 38.9],
  },
  {
    slug: "likya-kiyilari",
    ad: "Likya kıyıları",
    kisaAd: "Likya",
    ozet: "Fethiye’den Antalya’ya koylar, kaya mezarları ve Kekova’nın batık kenti.",
    turSayisi: 8,
    gece: [4, 5],
    enDusukFiyat: 13900,
    sezon: "Nisan-Ekim",
    temalar: ["deniz", "tarih"],
    duraklar: [
      { ad: "Fethiye", konum: [29.12, 36.62] },
      { ad: "Kaş", konum: [29.64, 36.2] },
      { ad: "Kekova", konum: [29.86, 36.19] },
      { ad: "Demre", konum: [29.99, 36.25] },
      { ad: "Olimpos", konum: [30.47, 36.4] },
      { ad: "Antalya", konum: [30.71, 36.9] },
    ],
    etiket: [30.0, 35.8],
  },
];

export const toplamTur = rotalar.reduce((toplam, rota) => toplam + rota.turSayisi, 0);
export const toplamAcenta = 38;
