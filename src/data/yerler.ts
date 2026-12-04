// ÖRNEK VERİ: Tur sayıları uydurma. Yer bilgileri kısa ve genel tutuldu.
import type { IlAdi } from "@/data/iller";
import type { Konum } from "@/lib/cizim";

export type Yer = {
  slug: string;
  ad: string;
  il: IlAdi;
  kategoriler: string[];
  unesco?: boolean;
  ozet: string;
  konum: Konum;
  turSayisi: number;
  /** Haritadaki adın noktanın hangi yanında duracağı. */
  etiketYonu: "sag" | "sol" | "ust" | "alt";
};

export const yerler: Yer[] = [
  {
    slug: "ani-oren-yeri",
    ad: "Ani Ören Yeri",
    il: "Kars",
    kategoriler: ["Tarih"],
    unesco: true,
    ozet: "Bin bir kiliseli şehir olarak bilinen Orta Çağ kenti, Arpaçay kıyısında.",
    konum: [43.57, 40.51],
    turSayisi: 14,
    etiketYonu: "alt",
  },
  {
    slug: "gobeklitepe",
    ad: "Göbeklitepe",
    il: "Şanlıurfa",
    kategoriler: ["Tarih"],
    unesco: true,
    ozet: "Bilinen en eski anıtsal yapılardan biri; yaklaşık 11.500 yıllık.",
    konum: [38.92, 37.22],
    turSayisi: 17,
    etiketYonu: "alt",
  },
  {
    slug: "sumela-manastiri",
    ad: "Sümela Manastırı",
    il: "Trabzon",
    kategoriler: ["Tarih", "Doğa"],
    ozet: "Altındere Vadisi’nde sarp bir kayalığa kurulmuş manastır.",
    konum: [39.66, 40.69],
    turSayisi: 19,
    etiketYonu: "sol",
  },
  {
    slug: "goreme",
    ad: "Göreme",
    il: "Nevşehir",
    kategoriler: ["Tarih", "Doğa"],
    unesco: true,
    ozet: "Peri bacaları ve kaya kiliseleriyle Kapadokya’nın kalbi.",
    konum: [34.83, 38.64],
    turSayisi: 31,
    etiketYonu: "ust",
  },
  {
    slug: "efes",
    ad: "Efes Antik Kenti",
    il: "İzmir",
    kategoriler: ["Tarih"],
    unesco: true,
    ozet: "Celsus Kütüphanesi’yle bilinen antik liman kenti.",
    konum: [27.34, 37.94],
    turSayisi: 11,
    etiketYonu: "sag",
  },
  {
    slug: "kekova",
    ad: "Kekova",
    il: "Antalya",
    kategoriler: ["Deniz", "Tarih"],
    ozet: "Batık kent kalıntıları ve sakin koylarıyla bilinen kıyı.",
    konum: [29.86, 36.19],
    turSayisi: 6,
    etiketYonu: "alt",
  },
];
