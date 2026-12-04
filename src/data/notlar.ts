// ÖRNEK VERİ: Gerçek gezgin notları onaydan geçtikten sonra eklenecek.

export type GezginNotu = {
  id: string;
  yer: string;
  metin: string;
  yazar: string;
  tarih: string;
};

export const ornekNotlar: GezginNotu[] = [
  {
    id: "1",
    yer: "Ani Ören Yeri",
    metin: "Ören yeri geniş ve rüzgâr sert. Kışın kat kat giyinin, yanınıza sıcak bir içecek alın.",
    yazar: "E. K.",
    tarih: "Ocak 2026",
  },
  {
    id: "2",
    yer: "Uzungöl",
    metin: "Hafta sonu öğleden sonra çok kalabalık oluyor. Sabah erken gidince gölün etrafını sakin sakin yürüdüm.",
    yazar: "M. A.",
    tarih: "Ağustos 2025",
  },
  {
    id: "3",
    yer: "Mardin",
    metin: "Eski şehrin sokakları dik ve taş. Rahat bir ayakkabı ve gün batımında bir teras yeter.",
    yazar: "S. T.",
    tarih: "Ekim 2025",
  },
];
