import { AraIkonu, AsagiIkonu } from "@/components/ikonlar";
import { temaAdlari, type Tema } from "@/data/rotalar";

const nereyeOnerileri = [
  "Kars ve Doğu Ekspresi",
  "Karadeniz yaylaları",
  "GAP ve Mardin",
  "Kapadokya",
  "Ege’nin antik kentleri",
  "Likya kıyıları",
];

const butceSecenekleri = [
  { deger: "", etiket: "Fark etmez" },
  { deger: "10000", etiket: "10.000 TL’ye kadar" },
  { deger: "20000", etiket: "20.000 TL’ye kadar" },
  { deger: "30000", etiket: "30.000 TL’ye kadar" },
  { deger: "45000", etiket: "45.000 TL’ye kadar" },
];

const alan = "block rounded-xl px-4 py-3 transition hover:bg-paper focus-within:bg-paper";
const alanEtiketi = "block text-xs font-semibold text-ink-soft";
const ayrac = <span aria-hidden="true" className="mx-1 hidden h-10 w-px shrink-0 bg-line md:block" />;

/**
 * Üç soruluk arama: Nereye? Bütçe? Neyi seversin?
 * Şimdilik /turlar sayfasına adres satırındaki değerlerle gider; JavaScript gerektirmez.
 * Site GitHub Pages'te bir alt klasörde yayınlandığı için adresin başına o klasör eklenir.
 */
export function AramaKutusu({ className = "" }: { className?: string }) {
  return (
    <form
      action={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/turlar/`}
      method="get"
      role="search"
      aria-label="Tur ara"
      className={`rounded-2xl border border-line bg-surface p-2 shadow-sm md:flex md:items-center ${className}`}
    >
      <label className={`${alan} md:flex-[1.4]`}>
        <span className={alanEtiketi}>Nereye?</span>
        <input
          type="text"
          name="nereye"
          list="nereye-onerileri"
          placeholder="Kars, Kapadokya, Karadeniz…"
          autoComplete="off"
          className="mt-1 w-full bg-transparent text-base text-ink placeholder:text-ink-soft/70 focus:outline-none"
        />
        <datalist id="nereye-onerileri">
          {nereyeOnerileri.map((oneri) => (
            <option key={oneri} value={oneri} />
          ))}
        </datalist>
      </label>
      {ayrac}
      <label className={`${alan} md:flex-1`}>
        <span className={alanEtiketi}>Bütçe (kişi başı)</span>
        <span className="relative mt-1 block">
          <select
            name="butce"
            defaultValue=""
            className="w-full appearance-none bg-transparent pr-6 text-base text-ink focus:outline-none"
          >
            {butceSecenekleri.map((secenek) => (
              <option key={secenek.deger} value={secenek.deger}>
                {secenek.etiket}
              </option>
            ))}
          </select>
          <AsagiIkonu className="pointer-events-none absolute right-0 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
        </span>
      </label>
      {ayrac}
      <label className={`${alan} md:flex-1`}>
        <span className={alanEtiketi}>Neyi seversin?</span>
        <span className="relative mt-1 block">
          <select
            name="tema"
            defaultValue=""
            className="w-full appearance-none bg-transparent pr-6 text-base text-ink focus:outline-none"
          >
            <option value="">Hepsi</option>
            {(Object.keys(temaAdlari) as Tema[]).map((tema) => (
              <option key={tema} value={tema}>
                {temaAdlari[tema]}
              </option>
            ))}
          </select>
          <AsagiIkonu className="pointer-events-none absolute right-0 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
        </span>
      </label>
      <button
        type="submit"
        className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-6 py-4 text-base font-semibold text-white transition hover:bg-brand-strong md:ml-1 md:mt-0 md:w-auto"
      >
        <AraIkonu className="h-5 w-5" />
        Turları göster
      </button>
    </form>
  );
}
