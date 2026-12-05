// ÖRNEK VERİ: Tasarım için kodla üretildi. Acenta adları (A Turizm, B Seyahat…), fiyatlar ve tarihler
// uydurmadır. Her rota için rotalar.ts dosyasındaki `turSayisi` kadar tur üretilir ve en ucuz turun fiyatı
// rotanın `enDusukFiyat` değerine eşit olur; böylece sitedeki sayılar birbirini tutar.
import { dahilAdlari, dahilSirasi, type Dahil } from "@/data/karsilastirma";
import { rotalar } from "@/data/rotalar";

export type Ulasim = "otobus" | "ucak" | "tren";

export const ulasimAdlari: Record<Ulasim, string> = {
  otobus: "Otobüsle",
  ucak: "Uçakla",
  tren: "Trenle",
};

export type Tur = {
  id: string;
  /** Rotanın kısa adı (rotalar.ts içindeki slug). */
  rota: string;
  ad: string;
  acenta: string;
  gece: number;
  kalkis: string;
  ulasim: Ulasim;
  /** Kişi başı başlangıç fiyatı. */
  fiyat: number;
  /** Dahil olmayan yemek, giriş ve dönüş eklenmiş tahmini fiyat. */
  herSeyDahil: number;
  dahil: Dahil[];
  /** Sıradaki kalkış tarihleri (YYYY-AA-GG). */
  tarihler: string[];
  /** Bilginin kaç gün önce kontrol edildiği. */
  sonKontrol: number;
  /** "Önerilen" sıralaması için. */
  sira: number;
  /** Turun acentanın sitesindeki sayfası. Örnek veride yok; gerçek veride ilanın kaynak adresi. */
  adres?: string;
  /** Ücretli öne çıkarma. Her zaman "Reklam" etiketiyle gösterilir, sıralamayı değiştirmez. */
  reklam?: boolean;
};

/** Uydurma acenta adları: gerçek bir firmayla karışmasın diye harf + tür. */
const ACENTALAR = "A B C D E F G H K L M N O P R S T U V Y"
  .split(" ")
  .map((harf, i) => `${harf} ${["Turizm", "Seyahat", "Tur"][i % 3]}`);

type RotaAyari = {
  adlar: string[];
  kalkislar: string[];
  ulasimlar: Ulasim[];
  /**
   * Sezonun ilk kalkış günü; sonraki kalkışlar haftada bir, hep aynı gün. Gün, bayram ve tatil kalkışları da olsun
   * diye seçildi (GAP salı: Ramazan Bayramı 9 Mart; Karadeniz cumartesi: Kurban Bayramı arifesi 15 Mayıs).
   */
  ilkKalkis: string;
};

const AYARLAR: Record<string, RotaAyari> = {
  "dogu-ekspresi": {
    adlar: ["Doğu Ekspresi ve Kars", "Doğu Ekspresi, Ani ve Çıldır", "Doğu Ekspresi, dönüş uçakla", "Karlar ülkesi Kars", "Kars ve Erzurum, Doğu Ekspresi ile"],
    kalkislar: ["Ankara", "İstanbul", "İzmir"],
    ulasimlar: ["tren"],
    ilkKalkis: "2026-12-12",
  },
  "karadeniz-yaylalari": {
    adlar: ["Karadeniz yaylaları", "Uzungöl, Ayder ve Sümela", "Yeşil Karadeniz turu", "Doğu Karadeniz ve yaylalar", "Rize ve Artvin yaylaları"],
    kalkislar: ["İstanbul", "Ankara", "İzmir", "Bursa"],
    ulasimlar: ["ucak", "otobus"],
    ilkKalkis: "2027-05-15",
  },
  "gap-mardin": {
    adlar: ["GAP ve Mardin", "Mezopotamya turu", "Göbeklitepe, Urfa ve Mardin", "Nemrut ve GAP turu"],
    kalkislar: ["İstanbul", "Ankara", "İzmir"],
    ulasimlar: ["ucak", "otobus"],
    ilkKalkis: "2027-03-02",
  },
  kapadokya: {
    adlar: ["Kapadokya", "Kapadokya ve balon turu", "Peri bacaları turu", "Hafta sonu Kapadokya", "Kapadokya ve yer altı şehirleri"],
    kalkislar: ["İstanbul", "Ankara", "İzmir", "Bursa", "Antalya", "Konya"],
    ulasimlar: ["otobus", "ucak"],
    ilkKalkis: "2026-12-11",
  },
  "ege-antik-kentler": {
    adlar: ["Ege’nin antik kentleri", "Efes ve Pamukkale", "Efes, Afrodisias ve Pamukkale", "Ege antik kentler turu"],
    kalkislar: ["İstanbul", "Ankara", "Bursa"],
    ulasimlar: ["otobus"],
    ilkKalkis: "2027-04-09",
  },
  "likya-kiyilari": {
    adlar: ["Likya kıyıları", "Kaş ve Kekova", "Likya yolu ve koylar", "Fethiye’den Antalya’ya"],
    kalkislar: ["İstanbul", "Ankara", "İzmir"],
    ulasimlar: ["ucak", "otobus"],
    ilkKalkis: "2027-04-23",
  },
};

/** Her derlemede aynı sonucu veren basit rastgele sayı üreteci. */
function uretec(tohum: number) {
  let a = tohum >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 23.412 gibi bir sayıyı vitrindeki gibi 23.400 ya da 22.900'e yuvarlar. */
const vitrinFiyati = (deger: number) => Math.max(100, Math.round(deger / 500) * 500 - 100);

/** Dahil olmayan kalemler için kişi başı tahmini ek tutar. */
function ekTutar(kalem: Dahil, gece: number, ulasim: Ulasim): number {
  switch (kalem) {
    case "aksam":
      return 450 * gece;
    case "girisler":
      return 1200;
    case "rehber":
      return 1500;
    case "donus":
      return ulasim === "ucak" ? 3200 : 1300;
    default:
      return 0;
  }
}

/** "Nasıl hesapladık?" için: acentanın fiyatına eklediğimiz tahmini bir kalem. */
export type EklenenKalem = { kalem: Dahil; ad: string; aciklama: string; tutar: number };

function kalemAciklamasi(kalem: Dahil, gece: number, ulasim: Ulasim): string {
  switch (kalem) {
    case "aksam":
      return `${gece} akşam, akşam başı 450 TL`;
    case "girisler":
      return "Turdaki müze ve ören yerleri";
    case "rehber":
      return "Rehber ücreti";
    case "donus":
      return { ucak: "Dönüş uçak bileti", otobus: "Dönüş otobüs bileti", tren: "Dönüş tren bileti" }[ulasim];
    default:
      return "";
  }
}

/**
 * Turun fiyatına dahil olmayan ve her şey dahil fiyata eklediğimiz kalemler, tutarlarıyla. Toplamları her şey dahil
 * fiyatla acentanın fiyatı arasındaki farktır (her şey dahil fiyat yüze yuvarlandığı için en çok 50 TL oynar).
 */
export function eklenenKalemler(tur: Pick<Tur, "dahil" | "gece" | "ulasim">): EklenenKalem[] {
  return dahilSirasi
    .filter((kalem) => !tur.dahil.includes(kalem))
    .map((kalem) => ({
      kalem,
      ad: dahilAdlari[kalem],
      aciklama: kalemAciklamasi(kalem, tur.gece, tur.ulasim),
      tutar: ekTutar(kalem, tur.gece, tur.ulasim),
    }))
    .filter((k) => k.tutar > 0);
}

/** Acentanın Bakanlık kaydı. Örnek veride uydurma: belge numarası "ÖRNEK-…", gerçek bir numarayla karışmasın. */
export type AcentaKaydi = { belgeNo: string; dogrulamaTarihi: string };

export function acentaKaydi(acenta: string): AcentaKaydi {
  const sira = ACENTALAR.indexOf(acenta) + 1;
  return { belgeNo: `ÖRNEK-${String(sira).padStart(2, "0")}`, dogrulamaTarihi: "2026-12-01" };
}

function gunEkle(tarih: string, gun: number): string {
  const d = new Date(`${tarih}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + gun);
  return d.toISOString().slice(0, 10);
}

function turlariUret(): Tur[] {
  const liste: Tur[] = [];
  rotalar.forEach((rota, rotaSirasi) => {
    const ayar = AYARLAR[rota.slug];
    if (!ayar) return;
    const rastgele = uretec(1000 + rotaSirasi * 7919);
    const sec = <T,>(dizi: readonly T[]) => dizi[Math.floor(rastgele() * dizi.length)];
    const [enAzGece, enCokGece] = rota.gece;

    for (let i = 0; i < rota.turSayisi; i++) {
      const ilk = i === 0;
      const gece = ilk ? enAzGece : enAzGece + Math.floor(rastgele() * (enCokGece - enAzGece + 1));
      const ulasim = ilk ? ayar.ulasimlar[0] : sec(ayar.ulasimlar);
      const pahalilik = 1 + 0.16 * (gece - enAzGece) + (ulasim === "ucak" && ayar.ulasimlar[0] !== "ucak" ? 0.15 : 0);
      const fiyat = ilk ? rota.enDusukFiyat : Math.max(rota.enDusukFiyat, vitrinFiyati(rota.enDusukFiyat * pahalilik * (1 + rastgele() * 0.45)));

      const dahil = dahilSirasi.filter((kalem) => {
        if (kalem === "konaklama" || kalem === "kahvalti") return true;
        const olasilik = { aksam: 0.5, rehber: 0.85, girisler: 0.45, donus: 0.7 }[kalem];
        return rastgele() < olasilik;
      });
      const ek = dahilSirasi.filter((kalem) => !dahil.includes(kalem)).reduce((t, kalem) => t + ekTutar(kalem, gece, ulasim), 0);

      // Kalkışlar haftada bir ya da iki haftada bir; tarihler hep ileri gider, aynı tarih iki kez yazılmaz.
      let hafta = Math.floor(rastgele() * 6);
      const tarihler = [0, 1, 2].map((k) => {
        const aralik = 1 + Math.floor(rastgele() * 2);
        if (k > 0) hafta += aralik;
        return gunEkle(ayar.ilkKalkis, hafta * 7);
      });
      liste.push({
        id: `${rota.slug}-${i + 1}`,
        rota: rota.slug,
        ad: ilk ? ayar.adlar[0] : sec(ayar.adlar),
        acenta: ACENTALAR[(rotaSirasi * 5 + i * 3) % ACENTALAR.length],
        gece,
        kalkis: ilk ? ayar.kalkislar[0] : sec(ayar.kalkislar),
        ulasim,
        fiyat,
        herSeyDahil: Math.round((fiyat + ek) / 100) * 100,
        dahil,
        tarihler,
        sonKontrol: Math.floor(rastgele() * rastgele() * 12),
        sira: 0,
      });
    }
  });

  // "Önerilen" sıra: rotalar birbirine karışsın, her rotanın en uygun turu öne yakın dursun.
  const karistir = uretec(42);
  return liste
    .map((tur) => ({ tur, puan: karistir() + (tur.fiyat === rotalar.find((r) => r.slug === tur.rota)?.enDusukFiyat ? -0.6 : 0) }))
    .sort((a, b) => a.puan - b.puan)
    .map(({ tur }, sira) => ({ ...tur, sira }));
}

export const turlar: Tur[] = turlariUret();

export const toplamTur = turlar.length;

/** Her rotanın en uygun her şey dahil fiyatı (ana sayfadaki rota kartları; Turlar sayfasıyla aynı rakam). */
export const rotaEnUygunFiyatlari: ReadonlyMap<string, number> = turlar.reduce(
  (harita, tur) => harita.set(tur.rota, Math.min(tur.herSeyDahil, harita.get(tur.rota) ?? Infinity)),
  new Map<string, number>(),
);
export const toplamAcenta = new Set(turlar.map((tur) => tur.acenta)).size;

/** Filtrelerde kalkış şehri seçenekleri, en çok turu olandan aza. */
export const kalkisSehirleri: string[] = Object.entries(
  turlar.reduce<Record<string, number>>((sayac, tur) => ({ ...sayac, [tur.kalkis]: (sayac[tur.kalkis] ?? 0) + 1 }), {}),
)
  .sort((a, b) => b[1] - a[1])
  .map(([sehir]) => sehir);
