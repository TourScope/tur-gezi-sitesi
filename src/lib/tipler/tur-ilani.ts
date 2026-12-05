// Gerçek tur verisinin tipleri. Sahibi: Veri ekibi (docs/EKIP.md).
//
// İlkeler (Araştırma 1, docs/sayfalar/tur-detay.md):
// - İlanlar elle girilir ve yalnızca bilgi içerir: tur adı, duraklar, gün sayısı, kalkış, tarih, fiyat,
//   dahil olanlar. Acentanın program metni ve fotoğrafları kopyalanmaz (FSEK).
// - Her ilanın acentası Bakanlığın resmi acenta sorgusunda "GEÇERLİ" çıkmış olmalı; sorgu tarihi saklanır.
// - Her ilanın bir son kontrol tarihi var. Acenta ilanı sahiplenince durum "sahiplenildi" olur;
//   kaldırılmasını isterse "kaldirildi" olur ve sitede gösterilmez.
import type { IlAdi } from "@/data/iller";
import type { Konum } from "@/lib/cizim";

/** YYYY-AA-GG biçiminde tarih. */
export type Tarih = string;

export type BelgeDurumu = "gecerli" | "iptal" | "bulunamadi";

/** Bir acentanın Bakanlık kaydı. Değerler kayıtta yazdığı gibidir. */
export type BakanlikKaydi = {
  durum: BelgeDurumu;
  /** Sorgunun yapıldığı gün. Ayda bir yenilenir. */
  sorguTarihi: Tarih;
  /** Kayıttaki "Acenta Unvanı". */
  acentaUnvani: string;
  /** Kayıttaki "Ticari Unvanı". */
  ticariUnvan: string;
  grup: "A" | "B" | "C";
  /** Merkezin bulunduğu il. */
  il: string;
};

export type Acenta = {
  /** Kısa ad, adreslerde ve ilanlarda kullanılır. */
  id: string;
  /** Sitede göründüğü ad (markası). */
  ad: string;
  belgeNo: string;
  /** Belge numarasını nereden bulduk: acentanın kendi sitesinde yazıyor mu, yoksa Bakanlık kaydında adla mı aradık? */
  belgeKaynagi: "acenta-sitesi" | "bakanlik-ad-aramasi";
  site: string;
  bakanlik: BakanlikKaydi;
  /** Bu acentanın ilanlarını kendisi mi düzenliyor? İlk aşamada hep "hayir". */
  sahiplenildi: boolean;
  not?: string;
};

export type Ulasim = "otobus" | "ucak" | "tren";

/** Turun fiyatına dahil olup olmadığını izlediğimiz kalemler. */
export type Kalem =
  | "konaklama"
  | "ulasim"
  | "rehber"
  /** Müze ve ören yeri girişleri (Bakanlık müzeleri; Müzekart bunları karşılar). */
  | "girisler"
  /** Milli park girişleri (Paşabağ, Dervent gibi vadiler). */
  | "milliPark"
  | "sigorta";

/** Fiyata dahil olmayan, turda yolcunun kendisinin ödeyeceği öğün sayıları. */
export type EksikOgunler = {
  kahvalti: number;
  ogle: number;
  aksam: number;
};

/** Haritada bir durak. Durak sözlüğündeki anahtarla ilanlara bağlanır. */
export type Durak = {
  ad: string;
  il: IlAdi;
  konum: Konum;
};

export type Kalkis = {
  tarih: Tarih;
  /** Kişi başı, iki kişilik odada, en ucuz otel seçeneğiyle. */
  fiyat: number;
};

export type IlanDurumu = "elle" | "sahiplenildi" | "kaldirildi";

export type TurIlani = {
  id: string;
  /**
   * Rota anahtarı (bölge). Turlar sayfası aynı rotadaki ilanları tek kartta toplar.
   * İlk bölge: "kapadokya".
   */
  rota: string;
  acenta: string;
  /** Kısa, kendi cümlemizle ad. Acentanın başlığı aynen alınmaz. */
  ad: string;
  /** Acentanın kendi tur kodu, sayfasında yazıyorsa. */
  acentaKodu?: string;
  /**
   * Aynı programı farklı acentalar satıyorsa ortak anahtar. Aynı tur kodu ya da birebir aynı kalkış
   * noktaları ve saatleri görülünce verilir. Kart bunları "aynı tur, N acentada" diye gösterebilir.
   */
  ortakProgram?: string;
  kaynakUrl: string;
  ulasim: Ulasim;
  /** Uçaklı turlarda havayolu. */
  havayolu?: string;
  /** Kalkış şehirleri, ilki ana kalkış. */
  kalkisSehirleri: string[];
  /** Otelde geçen gece. */
  otelGecesi: number;
  /** Yolda geçen geceler dahil toplam gün. */
  toplamGun: number;
  /** Durak sözlüğündeki anahtarlar, programdaki sırayla. */
  duraklar: string[];
  /**
   * İsteğe bağlı: duraklar gün gün (gunler[0] = 1. gün). Uzunluğu toplamGun'dur; durak olmayan gün (ör. dönüş)
   * boş dizidir. Günler sırayla birleşince duraklar ile birebir aynıdır. Yoksa sayfa tek numaralı liste gösterir.
   */
  gunler?: string[][];
  kalkislar: Kalkis[];
  paraBirimi: "TRY";
  dahil: Kalem[];
  eksikOgunler: EksikOgunler;
  /**
   * Programda yurt dışına geçilen yerler (ör. "Batum, Gürcistan"). Bunlar durak sözlüğüne girmez, haritada
   * çizilmez. Doluysa her şey dahil fiyata yurt dışı çıkış harcı eklenir; kartta kimlik ve sağlık sigortası
   * uyarısı gösterilmeli.
   */
  yurtDisi?: string[];
  /** Fiyata dahil olmayan isteğe bağlı etkinlikler (balon, ATV…). Her şey dahil fiyata eklenmez. */
  istegeBagli: string[];
  /** Bu ilanı acentanın sayfasında son kontrol ettiğimiz gün. */
  sonKontrol: Tarih;
  durum: IlanDurumu;
  /** Veri girerken görülen tutarsızlıklar (ör. başlıkta 1 gece, programda 2 gece). */
  not?: string;
};
