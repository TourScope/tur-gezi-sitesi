// "Ne zaman?" filtresindeki tatil dönemleri (docs/sayfalar/turlar.md, bölüm 2).
//
// Bayram tarihleri Diyanet'in dini günler listesinden, okul tatilleri MEB'in çalışma takviminden, resmî tatiller
// 2429 sayılı Kanun'dan. Her dönemin kaynağı ve en son kontrol edildiği gün yanında yazar.
//
// Kural: bir tur, kalkış tarihlerinden biri dönemin `baslangic` ile `bitis` günleri arasındaysa (ikisi dahil) o
// döneme uyar. Aralıklar tatile çıkılan günleri kapsar: bayramlarda arife günü, okul tatillerinde karne günü dahil.
// Bitmiş dönem menüde görünmez.
//
// Bakım: Diyanet bir sonraki yılın listesini genelde yaz ortasında, MEB çalışma takvimini haziranda açıklar.
// Açıklanınca yeni yılın dönemleri eklenir; idari izinle uzatılan bayram tatilleri ayrıca duyurulur, o zaman
// `bitis` güncellenir.

export type Donem = {
  /** Adreste görünen kimlik: `/turlar/?zaman=ramazan-bayrami-2027`. */
  id: string;
  ad: string;
  /** Ana sayfadaki "Bayramda" kısayolu en yakın dini bayramı açar. */
  cesit: "dini-bayram" | "resmi-tatil" | "okul-tatili";
  /** Kalkışın bu döneme sayıldığı ilk ve son gün (YYYY-AA-GG, ikisi dahil). */
  baslangic: string;
  bitis: string;
  /** Tarihlerin dayandığı resmî kaynak. */
  kaynak: string;
  kaynakAdresi: string;
  /** Kaynağın en son kontrol edildiği gün. */
  kontrol: string;
  /** Aralığın nasıl seçildiği (yalnızca bu dosyada). */
  not?: string;
};

const DIYANET_2027 = "https://vakithesaplama.diyanet.gov.tr/icerik.php?icerik=154";
const MEB_2026_2027 = "https://www.meb.gov.tr/2026-2027-egitim-ogretim-yili-takvimi-aciklandi/haber/41057/tr";
const KANUN_2429 = "https://vakithesaplama.diyanet.gov.tr/2429_kanun.php";

/** Tarih sırasıyla. */
export const donemler: Donem[] = [
  {
    id: "yilbasi-2027",
    ad: "Yılbaşı",
    cesit: "resmi-tatil",
    baslangic: "2026-12-29",
    bitis: "2027-01-01",
    kaynak: "2429 sayılı Ulusal Bayram ve Genel Tatiller Hakkında Kanun: 1 Ocak resmî tatil",
    kaynakAdresi: KANUN_2429,
    kontrol: "2026-12-05",
    not: "Yılbaşı gecesini turda geçirenler: 29-31 Aralık ve 1 Ocak kalkışları.",
  },
  {
    id: "yariyil-tatili-2027",
    ad: "Yarıyıl tatili",
    cesit: "okul-tatili",
    baslangic: "2027-01-22",
    bitis: "2027-02-06",
    kaynak: "MEB 2026-2027 çalışma takvimi: yarıyıl tatili 25 Ocak – 5 Şubat 2027 (birinci dönem 22 Ocak Cuma biter)",
    kaynakAdresi: MEB_2026_2027,
    kontrol: "2026-12-05",
    not: "Karne günü (22 Ocak Cuma) akşamından tatilin son cumartesisine kadar kalkışlar. Halk arasında sömestr.",
  },
  {
    id: "ramazan-bayrami-2027",
    ad: "Ramazan Bayramı",
    cesit: "dini-bayram",
    baslangic: "2027-03-08",
    bitis: "2027-03-11",
    kaynak: "Diyanet İşleri Başkanlığı, 2027 dini günler listesi: arefe 8 Mart Pazartesi, bayram 9-11 Mart 2027",
    kaynakAdresi: DIYANET_2027,
    kontrol: "2026-12-05",
    not: "MEB'in ikinci dönem ara tatili (8-12 Mart 2027) aynı haftada.",
  },
  {
    id: "23-nisan-2027",
    ad: "23 Nisan",
    cesit: "resmi-tatil",
    baslangic: "2027-04-22",
    bitis: "2027-04-24",
    kaynak: "2429 sayılı Kanun: 23 Nisan Ulusal Egemenlik ve Çocuk Bayramı resmî tatil",
    kaynakAdresi: KANUN_2429,
    kontrol: "2026-12-05",
    not: "2027'de cumaya denk geliyor (üç günlük hafta sonu): perşembe akşamından cumartesiye kalkışlar.",
  },
  {
    id: "kurban-bayrami-2027",
    ad: "Kurban Bayramı",
    cesit: "dini-bayram",
    baslangic: "2027-05-15",
    bitis: "2027-05-19",
    kaynak: "Diyanet İşleri Başkanlığı, 2027 dini günler listesi: arefe 15 Mayıs Cumartesi, bayram 16-19 Mayıs 2027",
    kaynakAdresi: DIYANET_2027,
    kontrol: "2026-12-05",
  },
  {
    id: "19-mayis-2027",
    ad: "19 Mayıs",
    cesit: "resmi-tatil",
    baslangic: "2027-05-18",
    bitis: "2027-05-19",
    kaynak: "2429 sayılı Kanun: 19 Mayıs Atatürk'ü Anma, Gençlik ve Spor Bayramı resmî tatil",
    kaynakAdresi: KANUN_2429,
    kontrol: "2026-12-05",
    not: "2027'de çarşambaya ve Kurban Bayramı'nın 4. gününe denk geliyor: bir gün önceki ve o günkü kalkışlar.",
  },
  {
    id: "yaz-tatili-2027",
    ad: "Yaz tatili",
    cesit: "okul-tatili",
    baslangic: "2027-06-25",
    bitis: "2027-08-31",
    kaynak: "MEB 2026-2027 çalışma takvimi: ders yılı 25 Haziran 2027 Cuma biter",
    kaynakAdresi: MEB_2026_2027,
    kontrol: "2026-12-05",
    not: "Eylüldeki okul açılışı 2027-2028 çalışma takvimi açıklanınca eklenecek; o zamana kadar bitiş 31 Ağustos.",
  },
];

export const donemBul: ReadonlyMap<string, Donem> = new Map(donemler.map((donem) => [donem.id, donem]));
