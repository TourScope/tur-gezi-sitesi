// Türkiye'nin 7 coğrafi bölgesi ve 81 ili. İl kodu plaka numarasıdır.
// Haritadaki il sınırları public/harita/iller.topo.json dosyasında durur ve illere bu kodla bağlanır.
// Bir ilin bölgesini değiştirmek için sadece buradaki satırı değiştirmek yeter; harita renkleri ve
// bölge sınırları buna göre kendiliğinden çizilir.

export type BolgeId =
  | "marmara"
  | "ege"
  | "akdeniz"
  | "ic-anadolu"
  | "karadeniz"
  | "dogu-anadolu"
  | "guneydogu-anadolu";

export type Bolge = {
  id: BolgeId;
  ad: string;
  /** Dar yerlerde (harita düğmeleri) kullanılan kısa ad. */
  kisaAd: string;
  /** Bölge süzgecindeki noktanın rengi: globals.css'teki `--color-bolge-*` rengi. */
  renk: string;
};

export const bolgeler: Bolge[] = [
  { id: "marmara", ad: "Marmara", kisaAd: "Marmara", renk: "var(--color-bolge-marmara)" },
  { id: "ege", ad: "Ege", kisaAd: "Ege", renk: "var(--color-bolge-ege)" },
  { id: "akdeniz", ad: "Akdeniz", kisaAd: "Akdeniz", renk: "var(--color-bolge-akdeniz)" },
  { id: "ic-anadolu", ad: "İç Anadolu", kisaAd: "İç Anadolu", renk: "var(--color-bolge-ic-anadolu)" },
  { id: "karadeniz", ad: "Karadeniz", kisaAd: "Karadeniz", renk: "var(--color-bolge-karadeniz)" },
  { id: "dogu-anadolu", ad: "Doğu Anadolu", kisaAd: "Doğu Anadolu", renk: "var(--color-bolge-dogu-anadolu)" },
  { id: "guneydogu-anadolu", ad: "Güneydoğu Anadolu", kisaAd: "Güneydoğu", renk: "var(--color-bolge-guneydogu-anadolu)" },
];

export type Il = { kod: number; ad: string; bolge: BolgeId };

const IL_LISTESI = [
  { kod: 1, ad: "Adana", bolge: "akdeniz" },
  { kod: 2, ad: "Adıyaman", bolge: "guneydogu-anadolu" },
  { kod: 3, ad: "Afyonkarahisar", bolge: "ege" },
  { kod: 4, ad: "Ağrı", bolge: "dogu-anadolu" },
  { kod: 5, ad: "Amasya", bolge: "karadeniz" },
  { kod: 6, ad: "Ankara", bolge: "ic-anadolu" },
  { kod: 7, ad: "Antalya", bolge: "akdeniz" },
  { kod: 8, ad: "Artvin", bolge: "karadeniz" },
  { kod: 9, ad: "Aydın", bolge: "ege" },
  { kod: 10, ad: "Balıkesir", bolge: "marmara" },
  { kod: 11, ad: "Bilecik", bolge: "marmara" },
  { kod: 12, ad: "Bingöl", bolge: "dogu-anadolu" },
  { kod: 13, ad: "Bitlis", bolge: "dogu-anadolu" },
  { kod: 14, ad: "Bolu", bolge: "karadeniz" },
  { kod: 15, ad: "Burdur", bolge: "akdeniz" },
  { kod: 16, ad: "Bursa", bolge: "marmara" },
  { kod: 17, ad: "Çanakkale", bolge: "marmara" },
  { kod: 18, ad: "Çankırı", bolge: "ic-anadolu" },
  { kod: 19, ad: "Çorum", bolge: "karadeniz" },
  { kod: 20, ad: "Denizli", bolge: "ege" },
  { kod: 21, ad: "Diyarbakır", bolge: "guneydogu-anadolu" },
  { kod: 22, ad: "Edirne", bolge: "marmara" },
  { kod: 23, ad: "Elazığ", bolge: "dogu-anadolu" },
  { kod: 24, ad: "Erzincan", bolge: "dogu-anadolu" },
  { kod: 25, ad: "Erzurum", bolge: "dogu-anadolu" },
  { kod: 26, ad: "Eskişehir", bolge: "ic-anadolu" },
  { kod: 27, ad: "Gaziantep", bolge: "guneydogu-anadolu" },
  { kod: 28, ad: "Giresun", bolge: "karadeniz" },
  { kod: 29, ad: "Gümüşhane", bolge: "karadeniz" },
  { kod: 30, ad: "Hakkari", bolge: "dogu-anadolu" },
  { kod: 31, ad: "Hatay", bolge: "akdeniz" },
  { kod: 32, ad: "Isparta", bolge: "akdeniz" },
  { kod: 33, ad: "Mersin", bolge: "akdeniz" },
  { kod: 34, ad: "İstanbul", bolge: "marmara" },
  { kod: 35, ad: "İzmir", bolge: "ege" },
  { kod: 36, ad: "Kars", bolge: "dogu-anadolu" },
  { kod: 37, ad: "Kastamonu", bolge: "karadeniz" },
  { kod: 38, ad: "Kayseri", bolge: "ic-anadolu" },
  { kod: 39, ad: "Kırklareli", bolge: "marmara" },
  { kod: 40, ad: "Kırşehir", bolge: "ic-anadolu" },
  { kod: 41, ad: "Kocaeli", bolge: "marmara" },
  { kod: 42, ad: "Konya", bolge: "ic-anadolu" },
  { kod: 43, ad: "Kütahya", bolge: "ege" },
  { kod: 44, ad: "Malatya", bolge: "dogu-anadolu" },
  { kod: 45, ad: "Manisa", bolge: "ege" },
  { kod: 46, ad: "Kahramanmaraş", bolge: "akdeniz" },
  { kod: 47, ad: "Mardin", bolge: "guneydogu-anadolu" },
  { kod: 48, ad: "Muğla", bolge: "ege" },
  { kod: 49, ad: "Muş", bolge: "dogu-anadolu" },
  { kod: 50, ad: "Nevşehir", bolge: "ic-anadolu" },
  { kod: 51, ad: "Niğde", bolge: "ic-anadolu" },
  { kod: 52, ad: "Ordu", bolge: "karadeniz" },
  { kod: 53, ad: "Rize", bolge: "karadeniz" },
  { kod: 54, ad: "Sakarya", bolge: "marmara" },
  { kod: 55, ad: "Samsun", bolge: "karadeniz" },
  { kod: 56, ad: "Siirt", bolge: "guneydogu-anadolu" },
  { kod: 57, ad: "Sinop", bolge: "karadeniz" },
  { kod: 58, ad: "Sivas", bolge: "ic-anadolu" },
  { kod: 59, ad: "Tekirdağ", bolge: "marmara" },
  { kod: 60, ad: "Tokat", bolge: "karadeniz" },
  { kod: 61, ad: "Trabzon", bolge: "karadeniz" },
  { kod: 62, ad: "Tunceli", bolge: "dogu-anadolu" },
  { kod: 63, ad: "Şanlıurfa", bolge: "guneydogu-anadolu" },
  { kod: 64, ad: "Uşak", bolge: "ege" },
  { kod: 65, ad: "Van", bolge: "dogu-anadolu" },
  { kod: 66, ad: "Yozgat", bolge: "ic-anadolu" },
  { kod: 67, ad: "Zonguldak", bolge: "karadeniz" },
  { kod: 68, ad: "Aksaray", bolge: "ic-anadolu" },
  { kod: 69, ad: "Bayburt", bolge: "karadeniz" },
  { kod: 70, ad: "Karaman", bolge: "ic-anadolu" },
  { kod: 71, ad: "Kırıkkale", bolge: "ic-anadolu" },
  { kod: 72, ad: "Batman", bolge: "guneydogu-anadolu" },
  { kod: 73, ad: "Şırnak", bolge: "guneydogu-anadolu" },
  { kod: 74, ad: "Bartın", bolge: "karadeniz" },
  { kod: 75, ad: "Ardahan", bolge: "dogu-anadolu" },
  { kod: 76, ad: "Iğdır", bolge: "dogu-anadolu" },
  { kod: 77, ad: "Yalova", bolge: "marmara" },
  { kod: 78, ad: "Karabük", bolge: "karadeniz" },
  { kod: 79, ad: "Kilis", bolge: "guneydogu-anadolu" },
  { kod: 80, ad: "Osmaniye", bolge: "akdeniz" },
  { kod: 81, ad: "Düzce", bolge: "karadeniz" },
] as const satisfies readonly Il[];

/** Geçerli il adları. Verilerde il adı yanlış yazılırsa derleme hata verir. */
export type IlAdi = (typeof IL_LISTESI)[number]["ad"];

export const iller: readonly Il[] = IL_LISTESI;

export const bolgeBul = new Map(bolgeler.map((bolge) => [bolge.id, bolge]));
export const ilKoduylaBul = new Map(iller.map((il) => [il.kod, il]));
export const ilAdiylaBul = new Map(iller.map((il) => [il.ad, il]));

/** İller Türkçe alfabe sırasıyla (listeler ve seçim kutusu için). */
export const alfabetikIller = [...iller].sort((a, b) => a.ad.localeCompare(b.ad, "tr"));
