// Kapadokya turlarında geçen duraklar. Konumlar [boylam, enlem], yaklaşık (birkaç yüz metre);
// haritada nokta ve rota çizgisi için yeter. Yerler ekibi aynı yerleri sayfa olarak açınca anahtarlar eşlenir.
import type { Durak } from "@/lib/tipler/tur-ilani";

export const duraklar = {
  "tuz-golu": { ad: "Tuz Gölü", il: "Aksaray", konum: [33.53, 38.73] },
  aksaray: { ad: "Aksaray", il: "Aksaray", konum: [34.03, 38.37] },
  "ihlara-vadisi": { ad: "Ihlara Vadisi", il: "Aksaray", konum: [34.297, 38.245] },
  "selime-katedrali": { ad: "Selime Katedrali", il: "Aksaray", konum: [34.264, 38.3] },
  narligol: { ad: "Narlıgöl", il: "Niğde", konum: [34.465, 38.335] },
  derinkuyu: { ad: "Derinkuyu Yeraltı Şehri", il: "Nevşehir", konum: [34.735, 38.374] },
  kaymakli: { ad: "Kaymaklı Yeraltı Şehri", il: "Nevşehir", konum: [34.751, 38.464] },
  "goreme-acik-hava-muzesi": { ad: "Göreme Açık Hava Müzesi", il: "Nevşehir", konum: [34.845, 38.64] },
  pasabag: { ad: "Paşabağ", il: "Nevşehir", konum: [34.855, 38.68] },
  "dervent-vadisi": { ad: "Dervent Vadisi", il: "Nevşehir", konum: [34.88, 38.665] },
  cavusin: { ad: "Çavuşin", il: "Nevşehir", konum: [34.835, 38.673] },
  avanos: { ad: "Avanos", il: "Nevşehir", konum: [34.847, 38.715] },
  uchisar: { ad: "Uçhisar Kalesi", il: "Nevşehir", konum: [34.805, 38.63] },
  "guvercinlik-vadisi": { ad: "Güvercinlik Vadisi", il: "Nevşehir", konum: [34.815, 38.628] },
  "ask-vadisi": { ad: "Aşk Vadisi", il: "Nevşehir", konum: [34.835, 38.655] },
  ortahisar: { ad: "Ortahisar", il: "Nevşehir", konum: [34.86, 38.627] },
  urgup: { ad: "Ürgüp", il: "Nevşehir", konum: [34.912, 38.631] },
  "uc-guzeller": { ad: "Üç Güzeller", il: "Nevşehir", konum: [34.919, 38.625] },
  mustafapasa: { ad: "Mustafapaşa (Sinasos)", il: "Nevşehir", konum: [34.897, 38.578] },
  ozkonak: { ad: "Özkonak Yeraltı Şehri", il: "Nevşehir", konum: [34.844, 38.762] },
  hacibektas: { ad: "Hacıbektaş", il: "Nevşehir", konum: [34.561, 39.009] },
  kayseri: { ad: "Kayseri", il: "Kayseri", konum: [35.487, 38.722] },
  "konya-mevlana": { ad: "Konya, Mevlana Müzesi", il: "Konya", konum: [32.505, 37.871] },
  sultanhani: { ad: "Sultanhanı Kervansarayı", il: "Aksaray", konum: [33.546, 38.248] },
} satisfies Record<string, Durak>;

export type DurakAnahtari = keyof typeof duraklar;
