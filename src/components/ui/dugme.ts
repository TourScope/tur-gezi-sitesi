/**
 * Düğme görünümü. Bağlantı (`Link`, `a`) da düğme (`button`) da aynı sınıfı kullanır, bu yüzden bileşen değil sınıf
 * döner: `<Link className={dugmeSinifi("ana")}>`. Yerleşim sınıfları (mt-4, w-full, lg:hidden) sona eklenir.
 * Renk, köşe, yükseklik ve odak çizgisi burada değişir, dosyalarda değil. Kurallar: docs/TASARIM.md "Düğmeler".
 */

export type DugmeTuru =
  /** Sayfadaki asıl iş: "Bütün turları göster", "Acentanın sayfasına git". Bir bölümde en fazla bir tane. */
  | "ana"
  /** Yanındaki ana düğmeden daha az önemli seçenek. */
  | "ikincil"
  /** Boş liste, "Daha fazla göster" gibi sakin işler: ince koyu çerçeve. */
  | "cizgili"
  /** Telefonda ekranın altında yüzen düğme ("Haritada gör"). */
  | "koyu"
  /** Koyu zeminli kutularda ana düğme. */
  | "beyaz"
  /** Koyu zeminli kutularda ikincil düğme. */
  | "beyaz-cizgili";

export type DugmeBoyutu =
  /** 44 px: dokunmaya uygun, sayfadaki düğmelerin çoğu. */
  | "orta"
  /** 36 px: üst çubuk ve kart içi gibi dar yerler. */
  | "kucuk";

const TEMEL =
  "inline-flex items-center justify-center gap-2 rounded-full text-center text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2";

const TURLER: Record<DugmeTuru, string> = {
  ana: "bg-brand text-white hover:bg-brand-strong focus-visible:outline-brand",
  ikincil: "border border-line bg-surface text-ink hover:border-ink focus-visible:outline-brand",
  cizgili: "border border-ink text-ink hover:bg-ink hover:text-white focus-visible:outline-brand",
  koyu: "bg-ink text-white hover:bg-ink/90 focus-visible:outline-brand",
  beyaz: "bg-white text-ink hover:bg-brand-soft focus-visible:outline-white",
  "beyaz-cizgili": "border border-white/30 text-white hover:border-white focus-visible:outline-white",
};

const BOYUTLAR: Record<DugmeBoyutu, string> = {
  orta: "min-h-11 px-5",
  kucuk: "min-h-9 px-4",
};

export function dugmeSinifi(tur: DugmeTuru, boyut: DugmeBoyutu = "orta"): string {
  return `${TEMEL} ${TURLER[tur]} ${BOYUTLAR[boyut]}`;
}
